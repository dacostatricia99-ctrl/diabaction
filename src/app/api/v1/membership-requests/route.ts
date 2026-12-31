import { NextResponse } from "next/server";
import { createMembershipRequest } from "@/lib/repo/requests";
import { alertTeam } from "@/lib/teamEmail";
import { formError, readPublicForm, MAX_LONG, MAX_SHORT } from "@/lib/publicForm";

// POST /api/v1/membership-requests — demande d'adhésion (permission membership.request,
// publique). La réception n'est confirmée qu'une fois la demande enregistrée.
export async function POST(request: Request) {
  const form = await readPublicForm(request, "membership");
  if ("response" in form) return form.response;

  const input = {
    lastName: form.field("lastName"),
    firstName: form.field("firstName"),
    phone: form.field("phone"),
    email: form.field("email"),
    city: form.field("city"),
    comment: form.field("comment"),
  };

  if (!input.lastName || !input.firstName || !input.phone) {
    return formError("Nom, prénom et téléphone sont requis.", 400);
  }
  const { comment, ...short } = input;
  if (comment.length > MAX_LONG || Object.values(short).some((v) => v.length > MAX_SHORT)) {
    return formError("Un des champs est trop long.", 400);
  }

  try {
    await createMembershipRequest(input);
  } catch (err) {
    console.error("[membership-requests] enregistrement échoué:", err);
    return formError("Votre demande n'a pas pu être enregistrée. Réessayez ou appelez-nous.", 503);
  }

  await alertTeam("membership");

  return NextResponse.json(
    { data: { received: true }, error: null, meta: { message: "Demande enregistrée." } },
    { status: 201 }
  );
}
