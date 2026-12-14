import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

if (Capacitor.isNativePlatform()) {
    async function iniciarNotificacoes() {
        let permissao = await PushNotifications.checkPermissions();

        if (permissao.receive === 'prompt') {
            permissao = await PushNotifications.requestPermissions();
        }

        if (permissao.receive !== 'granted') return;

        await PushNotifications.addListener('registration', (token) => {
            console.log('Token de notificações:', token.value);
        });

        await PushNotifications.addListener('registrationError', (erro) => {
            console.error('Erro ao registrar notificações:', erro);
        });

        await PushNotifications.addListener('pushNotificationReceived', (notificacao) => {
            console.log('Notificação recebida:', notificacao);
        });

        await PushNotifications.addListener('pushNotificationActionPerformed', (acao) => {
            console.log('Notificação aberta:', acao);
        });

        await PushNotifications.register();
    }

    iniciarNotificacoes().catch(console.error);
}
