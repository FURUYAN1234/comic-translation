export const comicMcpPort = Number(process.env.COMIC_TRANSLATION_MCP_PORT ?? 45936);
if (!Number.isInteger(comicMcpPort) || comicMcpPort < 1024 || comicMcpPort > 65535) {
  throw new Error('Invalid Comic Translation MCP port');
}
