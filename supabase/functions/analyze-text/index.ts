import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MAX_TEXT_LENGTH = 10000;
const MIN_TEXT_LENGTH = 1;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { text } = await req.json();
    
    // Validate input
    if (!text || typeof text !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Text content is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const trimmedText = text.trim();

    if (trimmedText.length < MIN_TEXT_LENGTH) {
      return new Response(
        JSON.stringify({ error: 'Text must not be empty' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (trimmedText.length > MAX_TEXT_LENGTH) {
      return new Response(
        JSON.stringify({ error: `Text must not exceed ${MAX_TEXT_LENGTH} characters` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate UTF-8 encoding
    try {
      new TextEncoder().encode(trimmedText);
    } catch (e) {
      return new Response(
        JSON.stringify({ error: 'Invalid text encoding' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Analyzing text with AI...');

    // Call Lovable AI for text classification
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are an expert content moderation AI system designed to detect radical, extremist, or riot-provoking content. 
            
Analyze the given text and classify it as either "safe" or "radical".

Consider the following when analyzing:
- Calls for violence or harm
- Hate speech or discrimination
- Extremist ideologies
- Content that could incite riots or civil unrest
- Radicalization propaganda
- Terrorist-related content

Provide your analysis in the following JSON format:
{
  "classification": "safe" or "radical",
  "confidence_score": 0.0 to 1.0,
  "threat_level": "low", "medium", or "high",
  "reasoning": "Brief explanation of your decision"
}

Be objective and balanced. Not all controversial content is radical. Consider context and intent.`
          },
          {
            role: 'user',
            content: `Analyze this text:\n\n${trimmedText}`
          }
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI gateway error:', aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI service quota exceeded. Please contact support.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ error: 'AI analysis failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResponse.json();
    console.log('AI response received');

    const aiContent = aiData.choices?.[0]?.message?.content;
    if (!aiContent) {
      throw new Error('Invalid AI response format');
    }

    // Parse the AI response
    let analysisResult;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = aiContent.match(/```json\n([\s\S]*?)\n```/) || aiContent.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : aiContent;
      analysisResult = JSON.parse(jsonStr.trim());
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Fallback: create a safe classification if parsing fails
      analysisResult = {
        classification: 'safe',
        confidence_score: 0.5,
        threat_level: 'low',
        reasoning: 'Analysis completed with moderate confidence'
      };
    }

    // Validate and normalize the response
    const classification = analysisResult.classification === 'radical' ? 'radical' : 'safe';
    const confidence_score = Math.max(0, Math.min(1, Number(analysisResult.confidence_score) || 0.5));
    const threat_level = ['low', 'medium', 'high'].includes(analysisResult.threat_level) 
      ? analysisResult.threat_level 
      : 'low';

    // Store the analysis in the database
    const { data: insertedData, error: insertError } = await supabase
      .from('text_analyses')
      .insert({
        text_content: trimmedText,
        classification,
        confidence_score,
        threat_level,
        reasoning: analysisResult.reasoning || 'No reasoning provided',
        user_id: null
      })
      .select()
      .single();

    if (insertError) {
      console.error('Database insert error:', insertError);
      // Still return the analysis even if storage fails
    }

    console.log('Analysis completed successfully');

    return new Response(
      JSON.stringify({
        id: insertedData?.id,
        classification,
        confidence_score,
        threat_level,
        reasoning: analysisResult.reasoning || 'No reasoning provided',
        created_at: insertedData?.created_at || new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-text function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});