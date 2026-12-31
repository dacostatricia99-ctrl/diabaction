import { NextResponse } from "next/server";
import { createContactMessage } from "@/lib/repo/requests";
import { alertTeam } from "@/lib/teamEmail";
import { formError, readPublicForm, MAX_LONG, MAX_SHORT } from "@/lib/publicForm";

// POST /api/v1/contact — message de contact (permission contact.send, publique).
// La réception n'est confirmée qu'une fois le message enregistré.
export async function POST(request: Request) {
  const form = await readPublicForm(request, "contact");
  if ("response" in form) return form.response;

  const input = {
    name: form.field("name"),
    phone: form.field("phone"),
    email: form.field("email"),
    message: form.field("message"),
  };

  if (!input.name || (!input.phone && !input.email)) {
    return formError("Votre nom et un téléphone ou un email sont requis pour vous recontacter.", 400);
  }
  const { message, ...short } = input;
  if (message.length > MAX_LONG || Object.values(short).some((v) => v.length > MAX_SHORT)) {
    return formError("Un des champs est trop long.", 400);
  }

  try {
    await createContactMessage(input);
  } catch (err) {
    console.error("[contact] enregistrement échoué:", err);
    return formError("Votre message n'a pas pu être enregistré. Réessayez ou appelez-nous.", 503);
  }

  await alertTeam("contact");

  return NextResponse.json(
    { data: { received: true }, error: null, meta: { message: "Message reçu." } },
    { status: 201 }
  );
}
