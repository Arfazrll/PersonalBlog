import { getRequestConfig } from 'next-intl/server';
import { defaultLocale } from './settings';
import messages from '../../messages/en.json';

export default getRequestConfig(async () => {
    return {
        locale: defaultLocale,
        messages,
        timeZone: 'Asia/Colombo'
    };
});
