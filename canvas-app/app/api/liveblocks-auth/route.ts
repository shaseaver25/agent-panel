import { Liveblocks } from "@liveblocks/node";
import { NextRequest } from "next/server";

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

export async function POST(request: NextRequest) {
  const { room } = await request.json();

  // Generate a simple random user for demo purposes
  const userId = `user-${Math.floor(Math.random() * 10000)}`;
  const colors = ["#E57373", "#64B5F6", "#81C784", "#FFD54F", "#BA68C8"];
  const color = colors[Math.floor(Math.random() * colors.length)];

  const session = liveblocks.prepareSession(userId, {
    userInfo: {
      name: `User ${userId.split("-")[1]}`,
      color,
    },
  });

  session.allow(room, session.FULL_ACCESS);

  const { status, body } = await session.authorize();
  return new Response(body, { status });
}
