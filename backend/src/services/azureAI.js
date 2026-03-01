const { AzureOpenAI } = require("openai");

const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
const apiKey = process.env.AZURE_OPENAI_API_KEY;
const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
const apiVersion = process.env.AZURE_OPENAI_API_VERSION;

const client = new AzureOpenAI({ endpoint, apiKey, apiVersion, deployment: deploymentName });

async function getChatResponse(messages) {
  const response = await client.chat.completions.create({
    model: deploymentName, 
    messages: messages,    
    max_tokens: 1024,      
    temperature: 0.7,      
  });
  return response.choices[0].message.content;
}

module.exports = { getChatResponse };