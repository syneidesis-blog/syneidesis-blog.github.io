
(() => {
    const secao = document.querySelector("#comentarios");
    if (!secao) return;

    const API = "https://api.syneidesis.com.br";
    const post = secao.dataset.post;
    const lang = secao.dataset.lang || "pt";

    const textos = {
        pt: {
            vazio: "Ainda não há comentários.",
            erroCarregar: "Não foi possível carregar os comentários.",
            responder: "Responder",
            excluir: "Excluir",
            seuNome: "Seu nome",
            resposta: "Escreva sua resposta...",
            enviarResposta: "Enviar resposta",
            enviandoResposta: "Enviando resposta...",
            respostaEnviada: "Resposta enviada! Ela aparecerá após a aprovação.",
            erroResposta: "Erro ao enviar resposta.",
            confirmar: "Tem certeza de que deseja excluir este comentário?",
            excluindo: "Excluindo comentário...",
            excluido: "Comentário excluído.",
            erroExcluir: "Não foi possível excluir o comentário.",
            enviando: "Enviando comentário...",
            comentarioEnviado: "Comentário enviado! Ele aparecerá após a aprovação.",
            erroComentario: "Erro ao enviar comentário.",
            avatar: "Avatar padrão",
        },
        en: {
            vazio: "There are no comments yet.",
            erroCarregar: "Unable to load comments.",
            responder: "Reply",
            excluir: "Delete",
            seuNome: "Your name",
            resposta: "Write your reply...",
            enviarResposta: "Send reply",
            enviandoResposta: "Sending reply...",
            respostaEnviada: "Reply sent! It will appear after approval.",
            erroResposta: "Error sending reply.",
            confirmar: "Are you sure you want to delete this comment?",
            excluindo: "Deleting comment...",
            excluido: "Comment deleted.",
            erroExcluir: "Unable to delete comment.",
            enviando: "Sending comment...",
            comentarioEnviado: "Comment sent! It will appear after approval.",
            erroComentario: "Error sending comment.",
            avatar: "Default avatar",
        },
        es: {
            vazio: "Todavía no hay comentarios.",
            erroCarregar: "No se pudieron cargar los comentarios.",
            responder: "Responder",
            excluir: "Eliminar",
            seuNome: "Tu nombre",
            resposta: "Escribe tu respuesta...",
            enviarResposta: "Enviar respuesta",
            enviandoResposta: "Enviando respuesta...",
            respostaEnviada: "¡Respuesta enviada! Aparecerá después de la aprobación.",
            erroResposta: "Error al enviar la respuesta.",
            confirmar: "¿Seguro que deseas eliminar este comentario?",
            excluindo: "Eliminando comentario...",
            excluido: "Comentario eliminado.",
            erroExcluir: "No se pudo eliminar el comentario.",
            enviando: "Enviando comentario...",
            comentarioEnviado: "¡Comentario enviado! Aparecerá después de la aprobación.",
            erroComentario: "Error al enviar el comentario.",
            avatar: "Avatar predeterminado",
        },
    };

    const t = textos[lang] || textos.pt;
    const formulario = document.querySelector("#form-comentario");
    const lista = document.querySelector("#lista-comentarios");
    const status = document.querySelector("#status-comentarios");

    let usuarioAutenticado = null;

    async function verificarSessao() {
        try {
            const resposta = await fetch(`${API}/api/auth/get-session`, {
                credentials: "include",
            });

            const sessao = await resposta.json();

            if (sessao?.user) {
                usuarioAutenticado =
                    sessao.user.username || sessao.user.name;

                const campoNome = document.querySelector("#nome-comentario");
                campoNome.value = usuarioAutenticado;
                campoNome.readOnly = true;
            }
        } catch {
            usuarioAutenticado = null;
        }
    }

    async function carregarComentarios() {
        try {
            const resposta = await fetch(
                `${API}/comments?post=${encodeURIComponent(post)}`,
                { credentials: "include" },
            );

            if (!resposta.ok) throw new Error();

            const dados = await resposta.json();
            lista.replaceChildren();

            if (dados.comments.length === 0) {
                lista.textContent = t.vazio;
                return;
            }

            const comentariosPorId = new Map();

            dados.comments.forEach((comentario) => {
                comentariosPorId.set(comentario.id, {
                    ...comentario,
                    respostas: [],
                });
            });

            const comentariosPrincipais = [];

            comentariosPorId.forEach((comentario) => {
                const pai = comentariosPorId.get(comentario.parent_id);

                if (pai) {
                    pai.respostas.push(comentario);
                } else {
                    comentariosPrincipais.push(comentario);
                }
            });

            function criarComentario(comentario) {
                const artigo = document.createElement("article");
                artigo.className = "comentario-publico";

                const cabecalho = document.createElement("div");
                cabecalho.className = "cabecalho-comentario";

                const avatarContainer = document.createElement("div");
                avatarContainer.className = "avatar-comentario";

                if (comentario.author_image) {
                    const avatar = document.createElement("img");
                    avatar.src = comentario.author_image;
                    avatar.alt = `Foto de ${comentario.author_name}`;
                    avatarContainer.append(avatar);
                } else {
                    avatarContainer.innerHTML = `
                        <svg viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true">
                            <circle cx="12" cy="8" r="4"></circle>
                            <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8H4z"></path>
                        </svg>
                    `;

                    avatarContainer.setAttribute("aria-label", t.avatar);
                }

                const nome = document.createElement("h3");
                nome.textContent = comentario.author_name;
                cabecalho.append(avatarContainer, nome);

                const conteudo = document.createElement("p");
                conteudo.textContent = comentario.content;

                const data = document.createElement("small");
                const dataComentario = new Date(
                    comentario.created_at.replace(" ", "T") + "Z",
                );

                data.textContent = dataComentario.toLocaleDateString(
                    lang === "en" ? "en-US" : lang === "es" ? "es-ES" : "pt-BR",
                );

                const botaoResponder = document.createElement("button");
                botaoResponder.type = "button";
                botaoResponder.textContent = t.responder;

                const areaResposta = document.createElement("div");
                areaResposta.hidden = true;

                botaoResponder.addEventListener("click", () => {
                    areaResposta.hidden = !areaResposta.hidden;
                });

                const formularioResposta = document.createElement("form");
                formularioResposta.className = "form-resposta";

                const campoNome = document.createElement("input");
                campoNome.type = "text";
                campoNome.maxLength = 60;
                campoNome.placeholder = t.seuNome;
                campoNome.required = true;

                if (usuarioAutenticado) {
                    campoNome.value = usuarioAutenticado;
                    campoNome.readOnly = true;
                }

                const campoTexto = document.createElement("textarea");
                campoTexto.maxLength = 3000;
                campoTexto.placeholder = t.resposta;
                campoTexto.required = true;

                const enviar = document.createElement("button");
                enviar.type = "submit";
                enviar.textContent = t.enviarResposta;

                formularioResposta.append(campoNome, campoTexto, enviar);

                formularioResposta.addEventListener("submit", async (evento) => {
                    evento.preventDefault();

                    enviar.disabled = true;
                    status.textContent = t.enviandoResposta;

                    try {
                        const resposta = await fetch(`${API}/comments`, {
                            method: "POST",
                            credentials: "include",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({
                                post,
                                name: campoNome.value,
                                content: campoTexto.value,
                                parent_id: comentario.id,
                            }),
                        });

                        const dados = await resposta.json();

                        if (!resposta.ok) {
                            throw new Error(dados.error || t.erroResposta);
                        }

                        formularioResposta.reset();
                        areaResposta.hidden = true;

                        if (usuarioAutenticado) {
                            campoNome.value = usuarioAutenticado;
                        }

                        status.textContent = t.respostaEnviada;
                    } catch (erro) {
                        status.textContent = erro.message;
                    } finally {
                        enviar.disabled = false;
                    }
                });

                areaResposta.append(formularioResposta);

                const acoesComentario = document.createElement("div");
                acoesComentario.className = "acoes-comentario";
                acoesComentario.append(data, botaoResponder);

                if (comentario.can_delete) {
                    const botaoExcluir = document.createElement("button");
                    botaoExcluir.type = "button";
                    botaoExcluir.textContent = t.excluir;
                    botaoExcluir.className = "botao-excluir";

                    botaoExcluir.addEventListener("click", async () => {
                        if (!window.confirm(t.confirmar)) return;

                        botaoExcluir.disabled = true;
                        status.textContent = t.excluindo;

                        try {
                            const resposta = await fetch(
                                `${API}/comments/${comentario.id}`,
                                {
                                    method: "DELETE",
                                    credentials: "include",
                                },
                            );

                            const resultado = await resposta.json();

                            if (!resposta.ok) {
                                throw new Error(
                                    resultado.error || t.erroExcluir,
                                );
                            }

                            status.textContent = t.excluido;
                            await carregarComentarios();
                        } catch (erro) {
                            status.textContent = erro.message;
                            botaoExcluir.disabled = false;
                        }
                    });

                    acoesComentario.append(botaoExcluir);
                }

                acoesComentario.append(areaResposta);
                artigo.append(cabecalho, conteudo, acoesComentario);

                if (comentario.respostas.length > 0) {
                    const respostas = document.createElement("div");
                    respostas.className = "respostas-comentario";

                    comentario.respostas.forEach((resposta) => {
                        respostas.append(criarComentario(resposta));
                    });

                    artigo.append(respostas);
                }

                return artigo;
            }

            comentariosPrincipais.forEach((comentario) => {
                lista.append(criarComentario(comentario));
            });
        } catch {
            lista.textContent = t.erroCarregar;
        }
    }

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const nome = document.querySelector("#nome-comentario").value;
        const conteudo = document.querySelector("#texto-comentario").value;

        status.textContent = t.enviando;

        try {
            const resposta = await fetch(`${API}/comments`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    post,
                    name: nome,
                    content: conteudo,
                }),
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.error || t.erroComentario);
            }

            formulario.reset();

            if (usuarioAutenticado) {
                document.querySelector("#nome-comentario").value =
                    usuarioAutenticado;
            }

            status.textContent = t.comentarioEnviado;
        } catch (erro) {
            status.textContent = erro.message;
        }
    });

    async function iniciarComentarios() {
        await verificarSessao();
        await carregarComentarios();
    }

    iniciarComentarios();
})();
