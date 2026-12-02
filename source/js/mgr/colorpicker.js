var colorpicker = function (config) {
    config = config || {};
    colorpicker.superclass.constructor.call(this, config);
};

Ext.extend(colorpicker, Ext.Component, {
    page: {}, window: {}, grid: {}, tree: {}, panel: {}, combo: {}, config: {}, jquery: {}, form: {}
});
Ext.reg('colorpicker', colorpicker);

ColorPicker = new colorpicker();

ColorPicker.coloris = {};
ColorPicker.coloris.context = document.createElement('canvas').getContext('2d');
/**
 * Convert any CSS color to a lowercase #rrggbb hex color
 * @param {string} color
 * @returns {string|null} The hex color or null, if the color is invalid
 */
ColorPicker.coloris.toHex = function (color) {
    var ctx = ColorPicker.coloris.context;
    color = (color || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(color)) {
        return color.toLowerCase();
    }
    // The canvas ignores an invalid color; use two different start colors to detect that
    ctx.fillStyle = '#000000';
    ctx.fillStyle = color;
    var first = ctx.fillStyle;
    ctx.fillStyle = '#ffffff';
    ctx.fillStyle = color;
    return (first === ctx.fillStyle && /^#[0-9a-f]{6}$/i.test(first)) ? first.toLowerCase() : null;
};

/**
 * Add input fields for the color channels (R, G, B as hexadecimal, R, G, B or H, S, L) and the alpha channel (if the
 * picker has an alpha slider) to the Coloris picker. The row is shared with the Agenda extra (same class), the first
 * loaded extra adds it.
 */
ColorPicker.coloris.initChannels = function () {
    var picker = document.getElementById('clr-picker'),
        format = document.getElementById('clr-format'),
        value = document.getElementById('clr-color-value'),
        alphaSlider = document.getElementById('clr-alpha-slider'),
        row = document.createElement('div'),
        inputs = [],
        definitions = {
            hex: [['R', 255], ['G', 255], ['B', 255], ['A', 255]],
            rgb: [['R', 255], ['G', 255], ['B', 255], ['A', 1]],
            hsl: [['H', 360], ['S', 100], ['L', 100], ['A', 1]]
        };
    if (!picker || !format || !value || !alphaSlider || picker.querySelector('.clr-channels')) {
        return;
    }
    row.className = 'clr-channels';
    for (var i = 0; i < 4; i++) {
        var label = document.createElement('label'),
            input = document.createElement('input');
        input.min = 0;
        label.appendChild(document.createElement('span'));
        label.appendChild(input);
        row.appendChild(label);
        inputs.push(input);
    }
    format.parentNode.insertBefore(row, format);

    var getFormat = function () {
        var checked = picker.querySelector('.clr-format input:checked');
        return checked ? checked.value : 'hex';
    };
    var hasAlpha = function () {
        return picker.getAttribute('data-alpha') === 'true';
    };
    var pad = function (n) {
        return ('0' + n.toString(16)).slice(-2);
    };
    // Get the opaque #rrggbb color of any CSS color string
    var parseColor = function (color) {
        var ctx = ColorPicker.coloris.context, parsed;
        ctx.fillStyle = '#000000';
        ctx.fillStyle = color;
        parsed = ctx.fillStyle;
        ctx.fillStyle = '#ffffff';
        ctx.fillStyle = color;
        if (parsed !== ctx.fillStyle) {
            return null;
        }
        if (/^#[0-9a-f]{6}$/i.test(parsed)) {
            return parsed;
        }
        var m = parsed.match(/^rgba\((\d+), (\d+), (\d+)/);
        return m ? '#' + pad(+m[1]) + pad(+m[2]) + pad(+m[3]) : null;
    };
    var toChannels = function (hex, colorFormat) {
        var r = parseInt(hex.substr(1, 2), 16) / 255,
            g = parseInt(hex.substr(3, 2), 16) / 255,
            b = parseInt(hex.substr(5, 2), 16) / 255;
        if (colorFormat !== 'hsl') {
            return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
        }
        var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, s = 0, d = max - min;
        if (d) {
            s = d / (1 - Math.abs(2 * l - 1));
            h = (max === r) ? ((g - b) / d) % 6 : (max === g) ? (b - r) / d + 2 : (r - g) / d + 4;
            h = (h * 60 + 360) % 360;
        }
        return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
    };
    var refresh = function () {
        var colorFormat = getFormat(), alpha = hasAlpha(), hex = parseColor(value.value);
        inputs[3].parentNode.style.display = alpha ? '' : 'none';
        if (!hex) {
            return;
        }
        var channels = toChannels(hex, colorFormat),
            a = Math.min(1, Math.max(0, parseFloat(alphaSlider.value) / 100));
        channels.push((colorFormat === 'hex') ? Math.round(a * 255) : Math.round(a * 100) / 100);
        inputs.forEach(function (input, index) {
            var definition = definitions[colorFormat][index];
            input.parentNode.firstChild.textContent = definition[0];
            if (colorFormat === 'hex') {
                input.type = 'text';
                input.maxLength = 2;
                input.removeAttribute('max');
            } else if (index === 3) {
                // A text input shows always a dot as decimal separator (a number input uses the browser locale)
                input.type = 'text';
                input.inputMode = 'decimal';
                input.removeAttribute('maxlength');
                input.removeAttribute('max');
            } else {
                input.type = 'number';
                input.step = 1;
                input.removeAttribute('maxlength');
                input.max = definition[1];
            }
            if (document.activeElement !== input) {
                input.value = (colorFormat === 'hex') ? pad(channels[index]) : channels[index];
            }
        });
    };
    var apply = function () {
        var colorFormat = getFormat(), alpha = hasAlpha(), numbers = inputs.map(function (input, index) {
            if (colorFormat === 'hex') {
                input.value = input.value.replace(/[^0-9a-f]/gi, '').slice(0, 2);
            }
            if (colorFormat !== 'hex' && index === 3) {
                input.value = input.value.replace(',', '.').replace(/[^0-9.]/g, '');
            }
            var n = (colorFormat === 'hex') ? parseInt(input.value, 16) : parseFloat(input.value);
            return Math.min(definitions[colorFormat][index][1], Math.max(0, isNaN(n) ? 0 : n));
        });
        if (colorFormat === 'hex') {
            value.value = '#' + numbers.slice(0, alpha ? 4 : 3).map(function (n) {
                return pad(Math.round(n));
            }).join('');
        } else if (colorFormat === 'rgb') {
            value.value = (alpha ? 'rgba(' : 'rgb(') + numbers.slice(0, alpha ? 4 : 3).join(', ') + ')';
        } else {
            value.value = (alpha ? 'hsla(' : 'hsl(') + numbers[0] + ', ' + numbers[1] + '%, ' + numbers[2] + '%' + (alpha ? ', ' + numbers[3] : '') + ')';
        }
        value.dispatchEvent(new Event('change', {bubbles: true}));
    };
    inputs.forEach(function (input) {
        input.addEventListener('input', apply);
    });
    // Refresh the inputs, if the picker is opened or the format or a color is changed. Only events in the picker, in
    // a Coloris field or in its swatch button are of interest, not every click or input in the manager.
    var isColorisTarget = function (target) {
        return !!(target && target.closest && target.closest('#clr-picker, .clr-field, .coloris'));
    };
    document.addEventListener('click', function (e) {
        if (isColorisTarget(e.target)) {
            setTimeout(refresh, 0);
        }
    }, true);
    document.addEventListener('input', function (e) {
        if (isColorisTarget(e.target) && !e.target.closest('.clr-channels')) {
            refresh();
        }
    });
    value.addEventListener('change', refresh);
    refresh();
};
