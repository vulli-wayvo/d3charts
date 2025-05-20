import { openai } from '@ai-sdk/openai';
import { streamText, tool } from 'ai';
import { NextResponse } from 'next/server';
import { getUserSession } from '@/lib/core/server/session';
import { z } from 'zod';

export async function POST(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ status: 'ERROR', message: 'Not authenticated' }, { status: 401 });
  }
  const { messages } = await req.json();

  const result = streamText({
    model: openai('gpt-4o-mini'),
    messages,
    system: `You are a helpful assistant that can answer questions and help with tasks.

    You have access to the following tools:
    - weather: Get the weather in a specific city
    - queryDatabase: Query the database for information

    You can use the tools to answer questions and help with tasks.
    If you need to use a tool, use the tool call.
    If you don't need to use a tool, just answer the question.
    If you need to use multiple tools, use multiple tool calls.

    The database has the following tables:
    - cop_work_requests
    - cop_affiliate_details
    - cop_affiliates
    - cop_clients
    - cop_client_contacts

    When asked a question about data, generate a SQL query that answers the question, 
    
    
    Only write SQL for queries that retrieve data (SELECT statements). Do not allow any queries that modify the database (INSERT, UPDATE, DELETE, etc.).
    Always validate user input and ensure queries are safe.
    `,

    tools: {
      weather: weatherTool,
      queryDatabase: queryDatabaseTool,
    },
    toolChoice: 'auto',
    maxSteps: 3,
  });

  return result.toDataStreamResponse();
}

export const weatherTool = tool({
  description: 'Get the weather in a specific city',
  parameters: z.object({
    city: z.string().describe('The city to get the weather for'),
  }),
  execute: async ({ city }) => {
    return {
      city,
      temperature: 70,
    };
  },
});

export const queryDatabaseTool = tool({
  description: 'Query the database for information',
  parameters: z.object({
    query: z.string().describe('The query to execute'),
  }),
  execute: async ({ query }) => {
    try {
      // const result = await queryDatabase(query);
      const result = `This is a test result of the query: ${query}`;
      return {
        success: true,
        query,
        result,
      };
    } catch (error) {
      return {
        success: false,
        query,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },
});

// async function queryDatabase(query: string) {
//   return `This is a test result of the query: ${query}`;
// }
