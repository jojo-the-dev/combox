Deno.serve(() => {
  return new Response(
    JSON.stringify({
      success: true,
      message: "ComBox backend is online.",
      service: "ComBox API",
      environment: "production",
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
      status: 200,
    },
  );
});