import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { router } from '@inertiajs/react';
import { toast } from 'react-toastify';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const GSI_SRC = 'https://accounts.google.com/gsi/client';

let gsiLoadPromise = null;

function loadGsi() {
    if (gsiLoadPromise) return gsiLoadPromise;

    gsiLoadPromise = new Promise((resolve, reject) => {
        if (window.google?.accounts?.id) {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = GSI_SRC;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => {
            gsiLoadPromise = null;
            reject(new Error('Falha ao carregar o Google Sign-In.'));
        };
        document.head.appendChild(script);
    });

    return gsiLoadPromise;
}

function errorMessage(error) {
    const status = error?.response?.status;
    const backendMsg = error?.response?.data?.message;

    if (backendMsg) return backendMsg;
    if (status === 401 || status === 403) return 'Não foi possível autenticar com o Google. Tente novamente.';
    if (status === 409) return 'Este email do Google já está vinculado a outra conta.';
    if (status === 422) {
        const errors = error?.response?.data?.errors;
        return (errors && Object.values(errors).flat()[0]) || 'Dados inválidos recebidos do Google.';
    }
    if (status >= 500) return 'Erro no servidor. Tente novamente mais tarde.';
    if (error?.message?.includes('Network Error') || error?.message?.includes('timeout')) {
        return 'Erro de conexão. Verifique sua internet e tente novamente.';
    }
    return error?.message || 'Erro ao conectar com o Google.';
}

/**
 * Login e vínculo com Google pelo Google Identity Services.
 *
 * O botão oficial do Google é desenhado dentro de `containerRef` e recebe o
 * clique de verdade da pessoa. Não dá para clicar nele por código: o Google
 * desenha o botão dentro de um iframe de outro domínio, e o navegador só abre
 * a janela de login a partir de um clique real.
 *
 * Cada nonce vale para uma única tentativa: depois de cada resposta o hook
 * busca outro no servidor e desenha o botão de novo com ele.
 *
 * status: 'loading' | 'ready' | 'error' (script do Google não carregou ou
 * falta o Client ID).
 */
// Texto que o próprio Google escreve no botão, por tela.
const BUTTON_TEXT = {
    login: 'signin_with',
    register: 'signup_with',
    link: 'continue_with',
};

export default function useGoogleAuth(mode = 'login') {
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState(GOOGLE_CLIENT_ID ? 'loading' : 'error');
    const containerRef = useRef(null);
    const modeRef = useRef(mode);
    modeRef.current = mode;
    const handleCredentialRef = useRef(null);
    const submittingRef = useRef(false);

    const renderButton = useCallback(async () => {
        const { data } = await axios.get(route('google.nonce'));

        window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: (response) => handleCredentialRef.current?.(response),
            ux_mode: 'popup',
            auto_select: false,
            nonce: data.nonce,
        });

        const container = containerRef.current;
        if (!container) return;

        container.replaceChildren();
        // Botão completo, com o texto, na largura da coluna (o Google aceita até 400px).
        window.google.accounts.id.renderButton(container, {
            type: 'standard',
            shape: 'pill',
            size: 'large',
            theme: 'filled_black',
            text: BUTTON_TEXT[modeRef.current] ?? BUTTON_TEXT.login,
            logo_alignment: 'center',
            locale: 'pt-BR',
            width: Math.min(400, Math.max(200, Math.floor(container.clientWidth))),
            click_listener: () => setIsLoading(true),
        });
        setStatus('ready');
    }, []);

    const handleCredential = useCallback(async (response) => {
        if (!response?.credential) {
            setIsLoading(false);
            toast.error('Nenhuma credencial recebida do Google.');
            return;
        }

        setIsLoading(true);
        submittingRef.current = true;

        try {
            const endpoint = modeRef.current === 'link' ? route('google.link') : route('google.token');
            const { data } = await axios.post(endpoint, { credential: response.credential });

            if (modeRef.current !== 'link' && data?.redirect) {
                toast.success('Login com Google realizado!');
                window.location.href = data.redirect;
                return;
            }

            if (modeRef.current === 'link') {
                toast.success(data?.message || 'Conta Google vinculada!');
                router.reload({ only: ['auth'] });
            }
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            submittingRef.current = false;
            setIsLoading(false);
            // O nonce foi consumido (com sucesso ou não): renova para a próxima tentativa.
            renderButton().catch(() => setStatus('error'));
        }
    }, [renderButton]);

    handleCredentialRef.current = handleCredential;

    useEffect(() => {
        if (!GOOGLE_CLIENT_ID) return undefined;
        let cancelled = false;

        loadGsi()
            .then(() => {
                if (cancelled || !window.google?.accounts?.id) return undefined;
                return renderButton();
            })
            .catch(() => {
                if (!cancelled) setStatus('error');
            });

        return () => {
            cancelled = true;
        };
    }, [renderButton]);

    // O Google não avisa quando a janela de login é fechada sem escolher conta.
    // Ao voltar o foco para a página, some com o indicador se nada chegou.
    useEffect(() => {
        const onFocus = () => {
            window.setTimeout(() => {
                if (!submittingRef.current) setIsLoading(false);
            }, 1500);
        };

        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
    }, []);

    const reportUnavailable = useCallback(() => {
        toast.error(
            GOOGLE_CLIENT_ID
                ? 'Não foi possível carregar o login com Google. Recarregue a página.'
                : 'Login com Google não está configurado.'
        );
    }, []);

    return { containerRef, isLoading, status, reportUnavailable };
}
