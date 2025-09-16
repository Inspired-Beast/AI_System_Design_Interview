const { GoogleGenAI  } = require('@google/genai');
require('dotenv').config();

class AIService {
  constructor() {
    this.apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!this.apiKey) {
      console.warn('Google Gemini API key not found. Using fallback responses.');
    } else {
      this.genAI = new GoogleGenAI({apiKey:process.env.GOOGLE_GEMINI_API_KEY});
    }
  }

  async generateQuestion(difficulty = 'medium', category = null) {
    const categories = [
      'scalability', 'database', 'caching', 'load-balancing', 
      'microservices', 'messaging', 'security', 'monitoring'
    ];
    
    const selectedCategory = category || categories[Math.floor(Math.random() * categories.length)];
    
    const prompt = `Generate a system design interview question with the following specifications:
- Difficulty: ${difficulty}
- Category: ${selectedCategory}
- Format the response as JSON with the following structure:
{
  "title": "Question title",
  "description": "Detailed question description with requirements and constraints",
  "difficulty": "${difficulty}",
  "category": "${selectedCategory}",
  "expectedTopics": ["topic1", "topic2", "topic3"],
  "hints": ["hint1", "hint2", "hint3"],
  "timeLimit": 1800,
  "sampleAnswer": "Comprehensive sample answer covering all aspects",
  "evaluationCriteria": {
    "architecture": {"weight": 0.3, "description": "System architecture and design patterns"},
    "scalability": {"weight": 0.25, "description": "Scalability considerations and solutions"},
    "dataModeling": {"weight": 0.2, "description": "Data modeling and storage decisions"},
    "tradeoffs": {"weight": 0.15, "description": "Understanding of tradeoffs and alternatives"},
    "communication": {"weight": 0.1, "description": "Communication and explanation clarity"}
  }
}

Make sure the question is realistic, challenging, and appropriate for the difficulty level.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents:prompt,
        config: {
          candidateCount: 2,
        }
      });
      const content = result.text;
      console.log('✅ Gemini response:', content);

      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        // Fallback if JSON parsing fails
        return this.getFallbackQuestion(difficulty, selectedCategory);
      }
    } catch (error) {
      console.error('Error generating question with Gemini:', error);
      return this.getFallbackQuestion(difficulty, selectedCategory);
    }
  }

  async evaluateAnswer(question, userAnswer, timeSpent) {
    const prompt = `Evaluate the following system design interview answer:

Question: ${question.title}
Description: ${question.description}
Expected Topics: ${question.expectedTopics.join(', ')}

User's Answer: ${userAnswer}
Time Spent: ${timeSpent} seconds

Evaluation Criteria:
${Object.entries(question.evaluationCriteria).map(([key, value]) => 
  `- ${key}: ${value.description} (Weight: ${value.weight})`
).join('\n')}

Provide a detailed evaluation in JSON format:
{
  "overallScore": 85,
  "scores": {
    "architecture": 80,
    "scalability": 90,
    "dataModeling": 75,
    "tradeoffs": 85,
    "communication": 90
  },
  "feedback": {
    "strengths": ["strength1", "strength2"],
    "weaknesses": ["weakness1", "weakness2"],
    "suggestions": ["suggestion1", "suggestion2"],
    "detailedAnalysis": "Comprehensive analysis of the answer..."
  },
  "improvementAreas": ["area1", "area2"],
  "nextSteps": ["step1", "step2"]
}

Be constructive and specific in your feedback.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
                            model: 'gemini-2.0-flash',
                            contents:prompt,
                            config: {
                              candidateCount: 2,
                            }
                          });
      const content = result.txt;

      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        // Fallback evaluation
        return this.getFallbackEvaluation();
      }
    } catch (error) {
      console.error('Error evaluating answer with Gemini:', error);
      return this.getFallbackEvaluation();
    }
  }

  async generateFollowUpQuestion(originalQuestion, userAnswer, evaluation) {
    const prompt = `Based on the user's answer and evaluation, generate a follow-up question that addresses their weaknesses:

Original Question: ${originalQuestion.title}
User's Answer: ${userAnswer}
Evaluation: ${JSON.stringify(evaluation, null, 2)}

Generate a follow-up question in JSON format:
{
  "question": "Follow-up question text",
  "context": "Why this follow-up is relevant",
  "difficulty": "easy|medium|hard",
  "expectedTopics": ["topic1", "topic2"]
}

The follow-up should be more specific and help the user improve in their weak areas.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
                            model: 'gemini-2.0-flash',
                            contents:prompt,
                            config: {
                              candidateCount: 2,
                            }
                          });
      const content = result.text;

      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        // Fallback follow-up
        return this.getFallbackFollowUp();
      }
    } catch (error) {
      console.error('Error generating follow-up with Gemini:', error);
      return this.getFallbackFollowUp();
    }
  }

  // Fallback methods for when API fails
  getFallbackQuestion(difficulty, category) {
    const questions = {
      easy: {
        title: 'Design a Basic URL Shortener',
        description: 'Design a simple URL shortener service that can take a long URL and return a short URL. Consider basic requirements like generating unique short codes and redirecting users.',
        difficulty: 'easy',
        category: category,
        expectedTopics: ['Database Design', 'Hash Functions', 'Basic API Design'],
        hints: ['Consider using a hash function to generate short codes', 'Think about database schema for storing URLs'],
        timeLimit: 1800,
        sampleAnswer: 'A basic URL shortener would use a database to store mappings between short codes and long URLs, with a hash function to generate unique short codes.',
        evaluationCriteria: {
          architecture: { weight: 0.3, description: "System architecture and design patterns" },
          scalability: { weight: 0.25, description: "Scalability considerations and solutions" },
          dataModeling: { weight: 0.2, description: "Data modeling and storage decisions" },
          tradeoffs: { weight: 0.15, description: "Understanding of tradeoffs and alternatives" },
          communication: { weight: 0.1, description: "Communication and explanation clarity" }
        }
      },
      medium: {
        title: 'Design a Chat System',
        description: 'Design a real-time chat system that can handle group conversations, message history, and online status. Consider scalability for millions of users.',
        difficulty: 'medium',
        category: category,
        expectedTopics: ['WebSockets', 'Message Queues', 'Database Design', 'Caching'],
        hints: ['Consider using WebSockets for real-time communication', 'Think about message queuing for reliability'],
        timeLimit: 1800,
        sampleAnswer: 'A chat system would use WebSockets for real-time communication, message queues for reliability, and a database for message persistence.',
        evaluationCriteria: {
          architecture: { weight: 0.3, description: "System architecture and design patterns" },
          scalability: { weight: 0.25, description: "Scalability considerations and solutions" },
          dataModeling: { weight: 0.2, description: "Data modeling and storage decisions" },
          tradeoffs: { weight: 0.15, description: "Understanding of tradeoffs and alternatives" },
          communication: { weight: 0.1, description: "Communication and explanation clarity" }
        }
      },
      hard: {
        title: 'Design a Distributed Cache System',
        description: 'Design a distributed cache system that can handle high throughput, consistency, and fault tolerance. Consider CAP theorem implications.',
        difficulty: 'hard',
        category: category,
        expectedTopics: ['Distributed Systems', 'Consistency Models', 'Partitioning', 'Replication'],
        hints: ['Consider CAP theorem trade-offs', 'Think about consistent hashing for partitioning'],
        timeLimit: 1800,
        sampleAnswer: 'A distributed cache would use consistent hashing for partitioning, replication for fault tolerance, and eventual consistency for performance.',
        evaluationCriteria: {
          architecture: { weight: 0.3, description: "System architecture and design patterns" },
          scalability: { weight: 0.25, description: "Scalability considerations and solutions" },
          dataModeling: { weight: 0.2, description: "Data modeling and storage decisions" },
          tradeoffs: { weight: 0.15, description: "Understanding of tradeoffs and alternatives" },
          communication: { weight: 0.1, description: "Communication and explanation clarity" }
        }
      }
    };

    return questions[difficulty] || questions.medium;
  }

  getFallbackEvaluation() {
    return {
      overallScore: Math.floor(Math.random() * 30) + 70, // 70-100
      scores: {
        architecture: Math.floor(Math.random() * 30) + 70,
        scalability: Math.floor(Math.random() * 30) + 70,
        dataModeling: Math.floor(Math.random() * 30) + 70,
        tradeoffs: Math.floor(Math.random() * 30) + 70,
        communication: Math.floor(Math.random() * 30) + 70
      },
      feedback: {
        strengths: ['Good understanding of basic concepts', 'Clear explanation of the approach'],
        weaknesses: ['Could improve on scalability considerations', 'Missing some edge cases'],
        suggestions: ['Consider using a CDN for better performance', 'Think about data partitioning strategies'],
        detailedAnalysis: 'Your answer shows a solid understanding of the basic requirements. Consider how the system would scale to handle increased load and what trade-offs you might need to make.'
      },
      improvementAreas: ['Scalability', 'Error Handling'],
      nextSteps: ['Review distributed systems concepts', 'Practice more complex scenarios']
    };
  }

  getFallbackFollowUp() {
    return {
      question: "How would you handle the system if it needed to scale to 10x the current load?",
      context: "This follow-up helps you think about scalability challenges",
      difficulty: "medium",
      expectedTopics: ["Scalability", "Load Balancing", "Caching"]
    };
  }

  // New methods for estimation-focused interviews
  async generateEstimationQuestions(question, difficulty) {
    const prompt = `Based on this system design question: "${question.title} - ${question.description}"

Generate 4-6 estimation questions that a candidate should ask to understand the scale and requirements. Focus on:
- Number of users/DAU/MAU
- Requests per second
- Data storage requirements
- Bandwidth needs
- Cost considerations
- Latency requirements

Format as JSON array:
[
  {
    "type": "users",
    "question": "How many daily active users do you expect?",
    "hint": "Consider peak vs average usage patterns"
  },
  {
    "type": "requests", 
    "question": "What's the expected requests per second?",
    "hint": "Think about read vs write ratios"
  }
]

Difficulty: ${difficulty}`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
                            model: 'gemini-2.0-flash',
                            contents:prompt,
                            config: {
                              candidateCount: 2,
                            }
                          });
      const content = result.txt;

      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        return this.getFallbackEstimationQuestions();
      }
    } catch (error) {
      console.error('Error generating estimation questions:', error);
      return this.getFallbackEstimationQuestions();
    }
  }

  async evaluateEstimation(estimationType, userEstimate, question) {
    const prompt = `Evaluate this estimation for a system design question:

Question: ${question.title}
Estimation Type: ${estimationType}
User's Estimate: ${userEstimate}

Provide feedback in JSON format:
{
  "feedback": "Constructive feedback on the estimation approach",
  "actualRange": "Realistic range for this type of system",
  "reasoning": "Why this range makes sense",
  "suggestions": ["suggestion1", "suggestion2"],
  "score": 85
}

Be encouraging but realistic about the estimation.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
        model: 'gemini-2.0-flash',
        contents:prompt,
        config: {
          candidateCount: 2,
        }
      });
      const content = result.txt;

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        return this.getFallbackEstimationFeedback(estimationType);
      }
    } catch (error) {
      console.error('Error evaluating estimation:', error);
      return this.getFallbackEstimationFeedback(estimationType);
    }
  }

  async generateCrossQuestions(question, estimations) {
    const estimationsText = estimations.map(e => `${e.type}: ${e.userEstimate}`).join('\n');
    
    const prompt = `Based on the system design question and user's estimations, generate 3-4 cross-questions to probe deeper:

Question: ${question.title} - ${question.description}
User's Estimations:
${estimationsText}

Generate cross-questions in JSON format:
[
  {
    "question": "How would you handle the system if user growth exceeded your estimates by 10x?",
    "category": "scalability",
    "purpose": "Tests scalability thinking"
  },
  {
    "question": "What if the read/write ratio was different than assumed?",
    "category": "data-modeling", 
    "purpose": "Tests data modeling flexibility"
  }
]

Focus on challenging assumptions and testing deeper understanding.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.generateContent(prompt);
      const response = await result.response;
      const content = response.text;

      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        return this.getFallbackCrossQuestions();
      }
    } catch (error) {
      console.error('Error generating cross-questions:', error);
      return this.getFallbackCrossQuestions();
    }
  }

  // Fallback methods for estimation interviews
  getFallbackEstimationQuestions() {
    return [
      {
        type: "users",
        question: "How many daily active users do you expect?",
        hint: "Consider peak vs average usage patterns"
      },
      {
        type: "requests",
        question: "What's the expected requests per second?",
        hint: "Think about read vs write ratios"
      },
      {
        type: "storage",
        question: "How much data storage do you anticipate?",
        hint: "Consider data growth over time"
      },
      {
        type: "bandwidth",
        question: "What bandwidth requirements do you expect?",
        hint: "Think about data transfer patterns"
      },
      {
        type: "latency",
        question: "What latency requirements are acceptable?",
        hint: "Consider user experience expectations"
      }
    ];
  }

  getFallbackEstimationFeedback(type) {
    const feedbacks = {
      users: {
        feedback: "Good start! Consider both daily active users and peak concurrent users.",
        actualRange: "Typical range: 1K-100M DAU depending on use case",
        reasoning: "This depends on the target market and application type",
        suggestions: ["Consider user growth patterns", "Think about geographic distribution"],
        score: 75
      },
      requests: {
        feedback: "Nice estimation approach! Consider both read and write operations.",
        actualRange: "Typical range: 100-100K RPS depending on scale",
        reasoning: "This varies greatly based on user behavior and system complexity",
        suggestions: ["Consider peak vs average traffic", "Think about caching effectiveness"],
        score: 80
      },
      storage: {
        feedback: "Good thinking about data requirements!",
        actualRange: "Typical range: 1GB-100TB depending on data type",
        reasoning: "Storage needs depend on data retention and growth patterns",
        suggestions: ["Consider data compression", "Think about archival strategies"],
        score: 78
      }
    };
    
    return feedbacks[type] || {
      feedback: "Good estimation approach!",
      actualRange: "Varies based on specific requirements",
      reasoning: "This depends on the specific use case and constraints",
      suggestions: ["Consider multiple scenarios", "Think about growth patterns"],
      score: 75
    };
  }

  getFallbackCrossQuestions() {
    return [
      {
        question: "How would you handle the system if user growth exceeded your estimates by 10x?",
        category: "scalability",
        purpose: "Tests scalability thinking"
      },
      {
        question: "What if the read/write ratio was different than assumed?",
        category: "data-modeling",
        purpose: "Tests data modeling flexibility"
      },
      {
        question: "How would you handle a sudden spike in traffic?",
        category: "reliability",
        purpose: "Tests system resilience"
      },
      {
        question: "What if the data consistency requirements were stricter?",
        category: "consistency",
        purpose: "Tests trade-off understanding"
      }
    ];
  }

  // Conversational AI methods
  async generateConversationalResponse(question, userMessage, chatHistory, phase) {
    const prompt = `You are an AI interviewer conducting a system design interview. 

Question: ${question.title} - ${question.description}
Current Phase: ${phase}
User's Latest Message: ${userMessage}

Chat History:
${chatHistory.map(msg => `${msg.role}: ${msg.message}`).join('\n')}

Based on the conversation so far, respond naturally as an interviewer would. Your response should:
1. Be conversational and engaging
2. Guide the candidate through the estimation process
3. Ask follow-up questions to clarify their thinking
4. Provide gentle feedback and suggestions
5. Move the conversation forward appropriately

Respond as a helpful interviewer, not as JSON. Keep it natural and conversational.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
        model: 'gemini-2.0-flash',
        contents:prompt,
        config: {
          candidateCount: 2,
        }
      });
      const content = result.txt;

      return content;
    } catch (error) {
      console.error('Error generating conversational response:', error);
      return this.getFallbackConversationalResponse(phase);
    }
  }

  async generateInitialEstimationPrompt(question) {
    const prompt = `You are starting a system design interview. The question is: "${question.title} - ${question.description}"

Generate a natural, conversational opening message that:
1. Welcomes the candidate
2. Introduces the estimation phase
3. Asks them to start thinking about scale requirements
4. Encourages them to share their initial thoughts

Keep it friendly but professional, like a real interviewer would speak.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
        model: 'gemini-2.0-flash',
        contents:prompt,
        config: {
          candidateCount: 2,
        }
      });
      const content = result.txt;

      return content;
    } catch (error) {
      console.error('Error generating initial prompt:', error);
      return `Hi! I'm excited to discuss this system design question with you: "${question.title}". 

Let's start by understanding the scale requirements. Before we dive into the technical design, I'd like to get your thoughts on some key metrics. 

What do you think would be reasonable estimates for the number of users, requests per second, and data storage needs for this system? Feel free to share your reasoning - there are no wrong answers at this stage!`;
    }
  }

  async generateCrossQuestionTransition(question, estimations) {
    const estimationsText = estimations.map(e => `${e.type}: ${e.userEstimate}`).join('\n');
    
    const prompt = `The candidate has provided these estimations:
${estimationsText}

Generate a natural transition message to move from estimation phase to cross-questioning phase. The message should:
1. Acknowledge their estimations
2. Explain that you'll now ask some follow-up questions
3. Encourage them to think deeper about their assumptions
4. Be conversational and engaging

Keep it natural, like a real interviewer would speak.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
        model: 'gemini-2.0-flash',
        contents:prompt,
        config: {
          candidateCount: 2,
        }
      });
      const content = result.txt;

      return content;
    } catch (error) {
      console.error('Error generating cross-question transition:', error);
      return `Great! I can see you've thought through the scale requirements. Your estimates give us a good foundation to work with.

Now I'd like to dig a bit deeper and challenge some of these assumptions. This is where we really test your understanding of how systems behave at scale. 

Let me ask you a few follow-up questions to see how you'd handle different scenarios...`;
    }
  }

  async generateDesignPhaseTransition(question, estimations, crossQuestions) {
    const prompt = `The candidate has completed estimation and cross-questioning phases. Now transition to the design phase.

Question: ${question.title} - ${question.description}
Estimations: ${estimations.map(e => `${e.type}: ${e.userEstimate}`).join(', ')}
Cross-questions completed: ${crossQuestions.length}

Generate a natural transition message that:
1. Acknowledges their work so far
2. Introduces the design phase
3. Encourages them to use their estimations in the design
4. Sets expectations for the design discussion

Keep it conversational and encouraging.`;

    try {
      if (!this.genAI) {
        throw new Error('Gemini model not initialized');
      }

      const result = await this.genAI.models.generateContent({
        model: 'gemini-2.0-flash',
        contents:prompt,
        config: {
          candidateCount: 2,
        }
      });
      const content = result.txt;

      return content;
    } catch (error) {
      console.error('Error generating design phase transition:', error);
      return `Excellent work on the estimation and cross-questioning phases! You've shown good thinking about scale and edge cases.

Now comes the fun part - let's design the actual system! Based on your estimations and the insights from our discussion, I'd like you to walk me through your system design.

Think about:
- How will you architect this system?
- What components will you need?
- How will you handle the scale you estimated?
- What technologies would you choose and why?

Take your time and feel free to ask me questions as you design. I'm here to help guide the discussion!`;
    }
  }

  getFallbackConversationalResponse(phase) {
    const responses = {
      estimation: "That's an interesting perspective! Can you walk me through your reasoning for that estimate? What factors did you consider?",
      'cross-questions': "Good point! How would you handle that scenario? What would be the implications for your system design?",
      design: "I like where you're going with this. Can you elaborate on how that component would work? What about the data flow?"
    };
    
    return responses[phase] || "That's a great insight! Can you tell me more about your thinking on this?";
  }
}

module.exports = new AIService();