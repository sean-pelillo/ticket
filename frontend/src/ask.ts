export async function ask(
  project: string,
  token: string,
  question: string,
  ticketId: string | undefined,
  render: (text: string) => void,
) {
  const response = await fetch("/api/projects/" + project + "/assistant", {
    method: "POST",
    headers: {
      authorization: "Bearer " + token,
      "content-type": "application/json",
    },
    body: JSON.stringify({ question, ticketId }),
    signal: AbortSignal.timeout(45000),
  });
  if (response.status === 429)
    return "Request limit reached. Try again in a minute.";
  if (response.status === 401) return "Sign in again to use the assistant.";
  if (
    !response.ok ||
    !response.body ||
    !response.headers.get("content-type")?.includes("text/event-stream")
  )
    throw Error();
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "",
    answer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw Error();
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]" && answer.trim()) return answer;
        const event = JSON.parse(data);
        if (event.error) throw Error();
        const chunk = event.choices?.[0]?.delta?.content ?? event.response;
        if (typeof chunk === "string" && chunk) {
          answer += chunk;
          render(answer);
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}
