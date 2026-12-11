# NaRye Agent Permissions

NaRye uses one permission layer across external connectors. Permission levels are none, read, create, edit, and full. Sensitive actions such as send, post, deploy, delete, and financial transfer require confirmation even when the connector has sufficient permission.

Provider OAuth/API scopes still apply. The permission layer cannot grant capabilities the external service has not authorized.
