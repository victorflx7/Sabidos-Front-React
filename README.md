# Sabidos² — Front-end

Plataforma de estudos full-stack (foco web) com **Dashboard**, **Agenda**, **Flashcards**, **Resumos** (com ditado por voz) e **Pomodoro**. Inclui **Modo Demo** com persistência em `localStorage` para testar todas as funcionalidades na Vercel mesmo sem o back-end publicado.

[![Deploy na Vercel](https://img.shields.io/badge/Vercel-Demo%20Online-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://sabidos-front-react.vercel.app)

## Tech Stack

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

## Funcionalidades

- **Dashboard:** resumo do tempo de foco e contagens de notas, cards e eventos.
- **Agenda:** calendário interativo com criação, edição e exclusão de eventos.
- **Flashcards:** criação, inversão frente/verso, visualização detalhada e edição.
- **Resumos:** editor completo com suporte a reconhecimento de voz (Web Speech API).
- **Pomodoro:** ciclos configuráveis, descansos curto/longo, áudio e registro de sessões.
- **Modo Demo (`localStorage`):** fallback local via `demoStorage.js` para navegação e testes sem depender da API.

## Como rodar localmente

```bash
git clone [https://github.com/SEU_USUARIO/Sabidos-Front-React.git](https://github.com/SEU_USUARIO/Sabidos-Front-React.git)
cd Sabidos-Front-React
npm install
npm run dev
