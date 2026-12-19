(function () {
    if (window.__primubisTvNavigationInstalled) {
        return;
    }
    window.__primubisTvNavigationInstalled = true;

    var focusableSelector = [
        'a[href]',
        'area[href]',
        'button:not([disabled])',
        'input:not([type="hidden"]):not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        'summary',
        'video[controls]',
        'audio[controls]',
        '[role="button"]',
        '[role="link"]',
        '[onclick]',
        '[tabindex]:not([tabindex="-1"])'
    ].join(',');

    var style = document.createElement('style');
    style.id = 'primubis-tv-focus-style';
    style.textContent =
        ':focus{' +
        'outline:4px solid #ffeb3b!important;' +
        'outline-offset:3px!important;' +
        'box-shadow:0 0 0 3px #101820,0 0 14px rgba(255,235,59,.95)!important' +
        '}' +
        'a,button,input,select,textarea,video,audio,[role="button"],[role="link"],[tabindex]{' +
        'scroll-margin:24px!important' +
        '}';
    (document.head || document.documentElement).appendChild(style);

    function isCandidate(element) {
        if (!element || element.nodeType !== 1) {
            return false;
        }
        return element.matches(focusableSelector);
    }

    function enhanceElement(element) {
        if (!isCandidate(element) || element.hasAttribute('tabindex')) {
            return;
        }
        if (element.matches('[onclick],[role="button"],[role="link"]')) {
            element.setAttribute('tabindex', '0');
        }
    }

    function enhanceTree(root) {
        if (!root || root.nodeType !== 1) {
            return;
        }
        enhanceElement(root);
        var elements = root.querySelectorAll(focusableSelector);
        for (var i = 0; i < elements.length; i++) {
            enhanceElement(elements[i]);
        }
    }

    function isVisible(element) {
        if (!element || !document.documentElement.contains(element)) {
            return false;
        }
        if (element.disabled || element.getAttribute('aria-disabled') === 'true') {
            return false;
        }
        if (element.closest('[hidden],[inert],[aria-hidden="true"]')) {
            return false;
        }
        if (element.matches('input[type="hidden"]') || element.matches(':disabled')) {
            return false;
        }

        var rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0 || element.getClientRects().length === 0) {
            return false;
        }
        var ancestor = element;
        while (ancestor && ancestor.nodeType === 1) {
            var computed = window.getComputedStyle(ancestor);
            if (computed.display === 'none'
                    || computed.visibility === 'hidden'
                    || computed.visibility === 'collapse'
                    || Number(computed.opacity) === 0) {
                return false;
            }
            ancestor = ancestor.parentElement;
        }
        return true;
    }

    function getFocusableElements() {
        var elements = document.querySelectorAll(focusableSelector);
        var result = [];
        for (var i = 0; i < elements.length; i++) {
            if (isVisible(elements[i])) {
                result.push(elements[i]);
            }
        }
        return result;
    }

    function scrollIntoViewIfNeeded(element) {
        var rect = element.getBoundingClientRect();
        var margin = 20;
        if (rect.top < margin
                || rect.bottom > window.innerHeight - margin
                || rect.left < margin
                || rect.right > window.innerWidth - margin) {
            try {
                element.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
            } catch (error) {
                if (!(error instanceof TypeError)) {
                    throw error;
                }
                element.scrollIntoView(false);
            }
        }
    }

    function focusElement(element) {
        element.focus();
        window.requestAnimationFrame(function () {
            scrollIntoViewIfNeeded(element);
        });
    }

    function findInDirection(current, key, elements) {
        var currentRect = current.getBoundingClientRect();
        var currentX = currentRect.left + currentRect.width / 2;
        var currentY = currentRect.top + currentRect.height / 2;
        var best = null;
        var bestScore = Infinity;

        for (var i = 0; i < elements.length; i++) {
            var candidate = elements[i];
            if (candidate === current) {
                continue;
            }

            var rect = candidate.getBoundingClientRect();
            var dx = rect.left + rect.width / 2 - currentX;
            var dy = rect.top + rect.height / 2 - currentY;
            var primary;
            var cross;

            if (key === 'ArrowRight' && dx > 1) {
                primary = dx;
                cross = Math.abs(dy);
            } else if (key === 'ArrowLeft' && dx < -1) {
                primary = -dx;
                cross = Math.abs(dy);
            } else if (key === 'ArrowDown' && dy > 1) {
                primary = dy;
                cross = Math.abs(dx);
            } else if (key === 'ArrowUp' && dy < -1) {
                primary = -dy;
                cross = Math.abs(dx);
            } else {
                continue;
            }

            var score = primary + cross * 2;
            if (score < bestScore) {
                best = candidate;
                bestScore = score;
            }
        }
        return best;
    }

    function scrollInDirection(current, key) {
        var vertical = key === 'ArrowUp' || key === 'ArrowDown';
        var delta = vertical ? window.innerHeight * 0.7 : window.innerWidth * 0.7;
        if (key === 'ArrowUp' || key === 'ArrowLeft') {
            delta = -delta;
        }

        var parent = current ? current.parentElement : null;
        while (parent && parent !== document.body && parent !== document.documentElement) {
            var computed = window.getComputedStyle(parent);
            var overflow = vertical ? computed.overflowY : computed.overflowX;
            var canScroll = vertical
                ? parent.scrollHeight > parent.clientHeight
                : parent.scrollWidth > parent.clientWidth;
            if (canScroll && (overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay')) {
                if (vertical) {
                    var nextTop = Math.max(0, Math.min(
                        parent.scrollTop + delta,
                        parent.scrollHeight - parent.clientHeight
                    ));
                    if (nextTop !== parent.scrollTop) {
                        parent.scrollTop = nextTop;
                        return true;
                    }
                } else {
                    var nextLeft = Math.max(0, Math.min(
                        parent.scrollLeft + delta,
                        parent.scrollWidth - parent.clientWidth
                    ));
                    if (nextLeft !== parent.scrollLeft) {
                        parent.scrollLeft = nextLeft;
                        return true;
                    }
                }
            }
            parent = parent.parentElement;
        }

        var page = document.scrollingElement || document.documentElement;
        if (vertical) {
            var pageTop = Math.max(0, Math.min(
                page.scrollTop + delta,
                page.scrollHeight - page.clientHeight
            ));
            if (pageTop !== page.scrollTop) {
                page.scrollTop = pageTop;
                return true;
            }
        } else {
            var pageLeft = Math.max(0, Math.min(
                page.scrollLeft + delta,
                page.scrollWidth - page.clientWidth
            ));
            if (pageLeft !== page.scrollLeft) {
                page.scrollLeft = pageLeft;
                return true;
            }
        }
        return false;
    }

    function isTextOrMediaControl(element) {
        if (!element || element.nodeType !== 1) {
            element = document.activeElement;
        }
        if (!element || element.nodeType !== 1) {
            return false;
        }
        return element.isContentEditable
            || !!element.closest('[contenteditable="true"],input,textarea,select,video,audio,[role="slider"]');
    }

    document.addEventListener('keydown', function (event) {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }
        var key = event.key;
        if (!key || key === 'Unidentified') {
            key = {
                37: 'ArrowLeft',
                38: 'ArrowUp',
                39: 'ArrowRight',
                40: 'ArrowDown'
            }[event.keyCode];
        }
        if (key !== 'ArrowUp'
                && key !== 'ArrowDown'
                && key !== 'ArrowLeft'
                && key !== 'ArrowRight') {
            return;
        }
        if (isTextOrMediaControl(event.target)) {
            return;
        }

        var elements = getFocusableElements();
        var active = document.activeElement;
        var current = isCandidate(active) && isVisible(active) ? active : null;
        if (!current) {
            if (elements.length > 0) {
                focusElement(elements[0]);
                event.preventDefault();
            }
            return;
        }

        var next = findInDirection(current, key, elements);
        if (next) {
            focusElement(next);
            event.preventDefault();
        } else if (scrollInDirection(current, key)) {
            event.preventDefault();
        }
    });

    document.addEventListener('focusin', function (event) {
        if (isCandidate(event.target)) {
            window.requestAnimationFrame(function () {
                scrollIntoViewIfNeeded(event.target);
            });
        }
    }, true);

    var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
            if (mutations[i].type === 'childList') {
                for (var j = 0; j < mutations[i].addedNodes.length; j++) {
                    enhanceTree(mutations[i].addedNodes[j]);
                }
            } else if (mutations[i].type === 'attributes') {
                enhanceElement(mutations[i].target);
            }
        }
    });

    enhanceTree(document.documentElement);
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['onclick', 'role']
    });

    function getOpenLayers() {
        var selector = [
            'dialog[open]',
            '[role="dialog"]',
            '[role="menu"]',
            '[aria-modal="true"]',
            '[aria-expanded="true"]',
            '.modal.show',
            '.modal.open',
            '.menu.open',
            '.menu.active',
            '.dropdown-menu.show',
            '.dropdown-menu.open',
            '.popup.show',
            '.popup.open',
            '[data-state="open"]'
        ].join(',');
        var elements = document.querySelectorAll(selector);
        var result = [];
        for (var i = 0; i < elements.length; i++) {
            if (isVisible(elements[i])) {
                result.push(elements[i]);
            }
        }
        return result;
    }

    function snapshotLayer(element) {
        return {
            element: element,
            className: String(element.className),
            ariaHidden: element.getAttribute('aria-hidden'),
            ariaExpanded: element.getAttribute('aria-expanded'),
            open: element.open,
            display: element.style.display
        };
    }

    function layerChanged(snapshot) {
        var element = snapshot.element;
        return !document.documentElement.contains(element)
            || !isVisible(element)
            || String(element.className) !== snapshot.className
            || element.getAttribute('aria-hidden') !== snapshot.ariaHidden
            || element.getAttribute('aria-expanded') !== snapshot.ariaExpanded
            || element.open !== snapshot.open
            || element.style.display !== snapshot.display;
    }

    window.__primubisTvHandleBack = function () {
        if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen();
            return true;
        }
        if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
            return true;
        }

        var layers = getOpenLayers();
        var snapshots = [];
        for (var i = 0; i < layers.length; i++) {
            snapshots.push(snapshotLayer(layers[i]));
        }

        var escape = new KeyboardEvent('keydown', {
            key: 'Escape',
            code: 'Escape',
            keyCode: 27,
            which: 27,
            bubbles: true,
            cancelable: true
        });
        (document.activeElement || document).dispatchEvent(escape);

        for (var j = 0; j < snapshots.length; j++) {
            if (layerChanged(snapshots[j])) {
                return true;
            }
        }

        var active = document.activeElement;
        var details = active && active.closest ? active.closest('details[open]') : null;
        if (details) {
            details.open = false;
            return true;
        }

        for (var k = 0; k < layers.length; k++) {
            var closeButton = layers[k].querySelector(
                '[aria-label="Close"],[title="Close"],.close,.btn-close,' +
                '[data-dismiss="modal"],[data-bs-dismiss="modal"]'
            );
            if (closeButton && isVisible(closeButton)) {
                closeButton.click();
                return true;
            }
            if (layers[k].tagName === 'DIALOG' && layers[k].open) {
                layers[k].close();
                return true;
            }
        }

        return false;
    };
})();
