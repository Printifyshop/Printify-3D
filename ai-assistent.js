(() => {
    'use strict';

    const normalize = value => String(value || '').toLocaleLowerCase('nl-NL').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    function showPage(pageId) {
        document.querySelectorAll('.page-section').forEach(section => section.classList.toggle('active', section.id === pageId));
        document.querySelectorAll('.page-link').forEach(link => link.classList.toggle('active', link.dataset.page === pageId));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    window.printifyAssistantNavigate = question => {
        const q = normalize(question);
        const wantsNavigation = /breng me|ga naar|open|laat zien|waar (is|vind|kan ik)|waar staat|toon|navigeer|spring naar|dia|slide/.test(q);
        if (!wantsNavigation) return '';

        if (/winkelwagen|winkelmand|bestellen|afrekenen|checkout/.test(q)) {
            document.getElementById('cartBtn')?.click();
            return 'Ik heb de winkelwagen geopend.';
        }
        if (/review|beoordeling/.test(q)) {
            showPage('shop-page');
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            return 'Ik heb je naar Contact & Reviews gebracht.';
        }
        if (/contact|e-mail|email|whatsapp/.test(q)) {
            showPage('shop-page');
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            return 'Ik heb je naar de contactgegevens gebracht.';
        }
        if (/quiz|plaza|weetje/.test(q)) {
            showPage('plaza-page');
            return 'Printify Plaza is geopend.';
        }
        if (/info|over ons|bestelinfo|hoe werkt|verzend|lever/.test(q)) {
            showPage('info-page');
            return 'Ik heb de informatie over bestellen en bezorgen geopend.';
        }
        if (/webshop|winkel|producten|shop|home/.test(q)) {
            showPage('shop-page');
            document.getElementById('producten')?.scrollIntoView({ behavior: 'smooth' });
            return 'Ik heb de webshop met producten geopend.';
        }

        const requestedProduct = document.querySelectorAll('.product-card[data-name]');
        for (const card of requestedProduct) {
            if (card.classList.contains('custom-design-card')) continue;
            const name = normalize(card.dataset.name);
            if (name && q.includes(name)) {
                showPage('shop-page');
                document.querySelector('.filter-btn[data-filter="all"]')?.click();
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                card.classList.add('assistant-highlight');
                window.setTimeout(() => card.classList.remove('assistant-highlight'), 2200);
                return `Ik heb ${card.dataset.name} voor je opgezocht.`;
            }
        }
        return '';
    };
})();
