// Dados do restaurante usados no início, no menu e no rodapé
export const restaurant = {
    name: 'MUSE Jidow',
    legalName: 'MUSE Jidow Restaurante',
    tagline: 'Cozinha halal no Kilamba',
    address: 'Av. Vanduném Loy, Golf 2 – Triângulo, Kilamba Kiaxi, Luanda',
    phone: '+244 922 426 262',
    phoneHref: 'tel:+244922426262',
    whatsappHref: 'https://wa.me/244922426262',
    facebookHref: 'https://facebook.com',
    timeZone: 'Africa/Luanda',
    // Aberto todos os dias
    hours: { days: 'Todos os dias', opens: '08:00', closes: '22:30' },
} as const;
