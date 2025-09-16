// Test Google Gemini integration
const { GoogleGenAI  } = require('@google/genai');
require('dotenv').config();

async function testGemini() {
  console.log('Testing Google Gemini integration...');
  
  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    console.log('❌ No Google Gemini API key found in environment');
    console.log('Please set GOOGLE_GEMINI_API_KEY in your .env file');
    return;
  }
  
  try {
    const genAI = new GoogleGenAI({apiKey:process.env.GOOGLE_GEMINI_API_KEY});
    // const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    console.log('✅ Google Gemini initialized successfully');
    
    // Test a simple request
    const prompt = 'Say "Hello from Google Gemini!" and confirm you are working.';
    const result = await genAI.models.generateContent({
                            model: 'gemini-2.0-flash',
                            contents:prompt,
                            config: {
                              candidateCount: 2,
                            }
                          });
    // const response = await result.response;
    const text = result.text;
    
    console.log('✅ Gemini response:', text);
    console.log('🎉 Google Gemini integration is working!');
    
  } catch (error) {
    console.error('❌ Error testing Gemini:', error.message);
    console.log('Please check your API key and try again');
  }
}

testGemini();
