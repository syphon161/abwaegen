import { z } from 'zod';
export const sourceSchema = z.object({ url: z.string().url(), date: z.string().date() });
export const statementSchema = z.object({ text: z.string().min(1), source: sourceSchema, status: z.enum(['KI-Entwurf','geprüft','Quellenbasiert']) });
export const topicSchema = z.object({ id: z.string(), title: z.string(), statements: z.array(statementSchema) });
export const partySchema = z.object({ id: z.string(), name: z.string(), topics: z.array(topicSchema) });
