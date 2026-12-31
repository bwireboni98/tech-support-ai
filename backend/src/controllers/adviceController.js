import {
  createConversation,
  findConversationByUuid,
  getFullConversationHistory,
  getRecentMessages,
  saveMessage
} from '../services/conversationService.js';
import { generateTechAdvice } from '../services/geminiService.js';
import { HttpError } from '../utils/httpError.js';

export function createAdviceController(deps = {}) {
  const findConv = deps.findConversationByUuid || findConversationByUuid;
  const createConv = deps.createConversation || createConversation;
  const saveMsg = deps.saveMessage || saveMessage;
  const getRecent = deps.getRecentMessages || getRecentMessages;
  const getHistory = deps.getFullConversationHistory || getFullConversationHistory;
  const generateAdvice = deps.generateTechAdvice || generateTechAdvice;

  async function ask(req, res, next) {
    try {
      const { question, conversation_uuid: conversationUuid, context } = req.validatedBody;

      let conversation;
      if (conversationUuid) {
        conversation = await findConv(conversationUuid);
        if (!conversation) {
          throw new HttpError(404, 'Conversation not found.');
        }
      } else {
        conversation = await createConv(question);
      }

      await saveMsg({
        conversationId: conversation.id,
        role: 'user',
        message: question
      });

      const recentMessages = await getRecent(conversation.id);

      const answer = await generateAdvice({
        messages: recentMessages,
        context: context || null
      });

      await saveMsg({
        conversationId: conversation.id,
        role: 'assistant',
        message: answer
      });

      return res.status(200).json({
        success: true,
        conversation_uuid: conversation.uuid,
        question,
        answer
      });
    } catch (err) {
      return next(err);
    }
  }

  async function history(req, res, next) {
    try {
      const { uuid } = req.validatedParams;
      const conversation = await findConv(uuid);

      if (!conversation) {
        throw new HttpError(404, 'Conversation not found.');
      }

      const messages = await getHistory(conversation.id);

      return res.status(200).json({
        success: true,
        conversation_uuid: conversation.uuid,
        title: conversation.title,
        messages
      });
    } catch (err) {
      return next(err);
    }
  }

  return { ask, history };
}

const defaultController = createAdviceController();
export const askAdvice = defaultController.ask;
export const getAdviceHistory = defaultController.history;
