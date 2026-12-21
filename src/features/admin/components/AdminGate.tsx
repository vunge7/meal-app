import { getSession } from "@/src/features/auth/server/session";

// Server Component: lê os cookies, por isso fica dentro de <Suspense>.
// Sem sessão o proxy já mandou para /login; aqui resta quem entrou sem o papel ADMIN.
export async function AdminGate({ children }: { children: React.ReactNode }) {
    const session = await getSession();
    if (!session?.isAdmin) {
        return (
            <p role="alert" className="text-text">
                A sua conta não tem permissão para gerir o menu. Peça o papel ADMIN a quem administra o sistema.
            </p>
        );
    }

    return children;
}
