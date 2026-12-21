import { HeaderNav } from "./HeaderNav";

// O cabeçalho não depende de dados da API: fica na App Shell de todas as rotas
export const Header = () => {
    return <HeaderNav />;
};
