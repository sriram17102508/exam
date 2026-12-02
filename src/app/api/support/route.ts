import { NextRequest, NextResponse } from "next/server";
import { getSupportConversations, addSupportMessage, getDb, saveDb } from "@/lib/db";

export async function GET() {
  try {
    const conversations = await getSupportConversations();
    return NextResponse.json({ conversations });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { conversationId = "sup-01", senderId, senderName, senderRole = "user", content, action } = body;

    const db = await getDb();

    // Human admin joining conversation action
    if (action === "join_human") {
      const conv = db.supportConversations.find((c) => c.id === conversationId);
      if (conv) {
        conv.status = "human_joined";
        conv.humanAgentName = senderName || "Chief Exam Controller (Admin)";
        conv.messages.push({
          id: `sys-${Date.now()}`,
          senderId: "system",
          senderName: "StudyCenter Desk",
          senderRole: "admin",
          content: `🔔 Human Administrator ${conv.humanAgentName} has joined the conversation. You are now speaking directly with StudyCenter administration.`,
          timestamp: new Date().toISOString(),
          isRead: true,
        });
        await saveDb(db);
        return NextResponse.json({ success: true, conversation: conv });
      }
    }

    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Message content cannot be empty." }, { status: 400 });
    }

    const updated = await addSupportMessage(conversationId, {
      senderId: senderId || "usr-student",
      senderName: senderName || "Student Account",
      senderRole: senderRole as any,
      content: content.trim(),
    });

    // If user asked something and human agent hasn't joined yet, trigger AI assistant triage response
    if (senderRole === "user" && updated && updated.status !== "human_joined") {
      setTimeout(async () => {
        try {
          await addSupportMessage(conversationId, {
            senderId: "ai-support",
            senderName: "StudyCenter AI Support",
            senderRole: "support_ai",
            content: "Thank you for reaching out! I have logged your inquiry. If this concerns your camera/audio permissions, account settings, or examination records, an administrator can also review this conversation directly. Would you like me to request a human administrator to join?",
          });
        } catch {}
      }, 500);
    }

    return NextResponse.json({ success: true, conversation: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
