const { Configuration, OpenAIApi } = require("openai");

exports.handler = async function(event) {
  const { selections } = JSON.parse(event.body);
  const configuration = new Configuration({ apiKey: process.env.OPENAI_API_KEY });
  const openai = new OpenAIApi(configuration);

  const prompt = `You are an expert marketing strategist.
Inputs:
Product: ${selections.product}
Variant: ${selections.variant}
Positioning: ${selections.positioning}
Pricing: ${selections.pricing}
Channel: ${selections.channel}
Audience: ${selections.audience}
Budget: ${selections.budget}%
Horizon: ${selections.horizon}

Provide JSON:
{
  "metrics": { "marketShare": "...%", "revenueGrowth": "...%", "riskLevel": "Low|Medium|High", "customerSat": "...%" },
  "narrative": "...",
  "recommendations": ["...","...","..."],
  "channelPlan": ["...","..."]
}`;

  const completion = await openai.createChatCompletion({
    model: "gpt-4",
    messages: [
      { role: "system", content: "You return valid JSON only." },
      { role: "user", content: prompt }
    ],
    temperature: 0.7,
    max_tokens: 400
  });

  let json;
  try {
    json = JSON.parse(completion.data.choices[0].message.content);
  } catch {
    return { statusCode: 500, body: JSON.stringify({ error: "Invalid JSON from AI" }) };
  }

  return {
    statusCode: 200,
    headers: { "Access-Control-Allow-Origin": "*" },
    body: JSON.stringify(json)
  };
};