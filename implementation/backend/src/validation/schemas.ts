import Joi from 'joi';

export const createConversationSchema = Joi.object({
  title: Joi.string().max(200).optional(),
});

export const createMessageSchema = Joi.object({
  content: Joi.string().min(1).max(4000).required(),
});

export const conversationIdSchema = Joi.string().uuid().required();
export const userIdSchema = Joi.string().required();
