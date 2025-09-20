import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { projectService } from "@/lib/services/project-service";
import { z } from "zod";

const DuplicateProjectSchema = z.object({
  name: z.string().min(1).max(100),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name } = DuplicateProjectSchema.parse(body);

    const project = await projectService.duplicateProject(
      params.id,
      name,
      session.user.id
    );
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Error duplicating project:", error);

    if (error instanceof Error && error.message.includes("not found")) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Invalid project data", details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to duplicate project" },
      { status: 500 }
    );
  }
}
