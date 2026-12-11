import { test, expect, TestInfo} from '@playwright/test'
import { LoginPage } from '../pages/login_page'
import { HomePage } from '../pages/home_page'
import { ADMIN, KathflixApi } from '../api_helper/kathflix_api'

const SENHA_USUARIO_TESTE = 'Senha123'

// Apenas os cenarios listados aqui(pelo nome do teste de um usuário criado pela API)
const CENARIOS_COM_USUARIOS = ['login com sucesso', 'acessar perfil']

let loginPage: LoginPage
let homePage: HomePage
const api = new KathflixApi() // tem acesso a classe(kathflix)/token
let prefixo: string 
let creatUser: string

function precisaDeUsuario(testInfo: TestInfo): boolean { //TESTINFO guarda informações do teste
    return CENARIOS_COM_USUARIOS.some((nome) => testInfo.title.includes(nome)) //verifica se o titulo contem "login com sucesso e retornar ou false ou true"
}

test.beforeEach(async ({page}, testInfo) => { 
    loginPage = new LoginPage(page)
    homePage = new HomePage(page)

    if (precisaDeUsuario(testInfo)) { //Só é executado quando precisa de usuario
        prefixo = `autologin-${Date.now()}-${testInfo.workerIndex}-`
        creatUser = await api.criarUsuario(prefixo, SENHA_USUARIO_TESTE)
    }

    await loginPage.acessarSite()

})

test.afterEach(async ({page}, testInfo) => {

    if(precisaDeUsuario(testInfo)) {

        await api.limparPorPrefixo(prefixo)
    }
})

test('login com sucesso', async ({page}) => {
    //act
    await loginPage.login(creatUser, SENHA_USUARIO_TESTE)

    await expect(page).toHaveURL(/home.html/)
    await expect(homePage.username).toHaveText('Usuário Automacao')
})

test('login com senha inválida', async ({page}) => {
     
    await loginPage.login(ADMIN.email, 'senha errada')

    await expect(loginPage.error).toHaveText('E-mail ou senha inválidos')
})

test('acessar perfil', async ({page}) => {

    await loginPage.login(creatUser, SENHA_USUARIO_TESTE)
    await expect(page).toHaveURL(/home.html/)

    await expect(homePage.profile).toBeVisible()
    await homePage.acessarPerfil()
    await expect(page).toHaveURL(/profile.html/)

})

