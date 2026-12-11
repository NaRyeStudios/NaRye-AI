# NaRye AI

NaRye AI is an intelligent creative assistant developed by NaRye Studios for writing, music, film, research, coding, and digital media.

## Current features
- Browser chat with streaming AI responses
- Gemini and Groq provider support
- 18+ Mature Creative Mode as a workflow setting
- Browser voice input/output and continuous voice conversation
- Conversation history stored locally in the browser
- **Agent Permissions Center** with connector/action policies
- Connector registry for GitHub, Vercel, Notes, Word/Documents, Gmail, Calendar, research, fitness, WhatsApp, social media, and finance
- Vercel-ready API endpoint

## Agent permissions
NaRye now has a central permission layer with levels: **none, read, create, edit, full**. Sensitive actions such as sending, posting, deploying, deleting, and financial transfers require explicit confirmation even when the connector has enough permission.

The permission layer does not replace OAuth/API authorization. Each external provider must still be connected and must expose the requested capability.

## Development
Run locally with npm install and npm run dev. Keep provider credentials in server environment variables and never commit secrets.
