import { ApiBase, Json} from "./common_api";

export const BASE_URL = 'http://localhost:3000'
export const ADMIN = {email: 'admin@kathflix.com', password: 'admin123'} 

export class KathflixApi extends ApiBase {

    constructor(baseUrl: string = BASE_URL) {
        super(baseUrl)
    }

// ----- Autenticação -----
    async login(email: string, password: string): Promise<string> {
        const r = await this.post<{token: string}>('/api/auth/login', {email, password}) 
        //estamos esperando uma propriedade chamada token do tipo string 
        this.token = r.token 
        return r.token
    }

// ----- Login -----
    
    loginAdmin() {
        return this.login(ADMIN.email, ADMIN.password)
    }

// ----- setup/ teardown -----

    resertBanco() {
        return this.post('/api/test/reset')
    }


// ----- Criar usuário comum e devolve um email, email começa com um prefixo, para o cleanup achar depois -----
    
    async criarUsuario(prefixo: string, password: string, extra: Json = {}): Promise<string> {
        const email = `${prefixo}user@kathflix.com` // prefixo gera um codigo( "id")
        await this.post('/api/test/seed', {
            users: [{
                name: 'Usuário Automacao',
                email,
                password,
                role: 'user',
                ...extra 
            }]
        }) 

        return email
    }

// ----- Remove usuários que começam com o prefixo -----

    limparPorPrefixo(prefixo: string) {
        return this.delete('/api/test/cleanup', {prefix: prefixo})// ele procura o prefix e deleta dependendo do que passarmos no prefixo
    }


}