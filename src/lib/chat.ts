export const MAX_CHAT_MESSAGE_LENGTH = 2000;
export const MAX_CHAT_HISTORY_LENGTH = 12000;
export const MAX_CHAT_MESSAGES = 20;
export type ChatProvider = 'groq' | 'gemini' | 'portfolio';
export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    error?: boolean;
}

export function isChatMessage(value: unknown): value is ChatMessage {
    if (!value || typeof value !== 'object') return false;
    const message = value as Record<string, unknown>;
    return (message.role === 'user' || message.role === 'assistant') &&
        typeof message.content === 'string' && message.content.trim().length > 0 &&
        message.content.length <= MAX_CHAT_MESSAGE_LENGTH;
}

export function prepareChatMessages(history: ChatMessage[]): ChatMessage[] {
    const firstUser = history.findIndex(message => message.role === 'user');
    if (firstUser === -1) return [];
    const messages = history.slice(firstUser).filter(message => !message.error).map(({ role, content }) => ({
        role, content: content.slice(0, MAX_CHAT_MESSAGE_LENGTH),
    }));
    let length = 0;
    const result: ChatMessage[] = [];
    for (const message of messages.slice(-MAX_CHAT_MESSAGES).reverse()) {
        if (length + message.content.length > MAX_CHAT_HISTORY_LENGTH) break;
        result.unshift(message);
        length += message.content.length;
    }
    while (result[0]?.role === 'assistant') result.shift();
    return result;
}

export function safeChatHref(value: string): string | null {
    try {
        const url = new URL(value, 'https://portfolio.invalid');
        return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? value : null;
    } catch {
        return null;
    }
}
