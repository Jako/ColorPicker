## Input Options

The following input options could be set in template variable settings if the
input type is set to `ColorPicker`.

![Input Options](img/input-options.png)

| Setting       | Description                                                                                                                                  | Default |
|---------------|----------------------------------------------------------------------------------------------------------------------------------------------|---------|
| Allow Blank   | Allow an empty value. If enabled, the picker shows a Delete button to clear the color.                                                       | Yes     |
| Format        | Set the preferred color string format.[^1]                                                                                                   | Hex     |
| Show Alpha    | Enable or disable alpha support. When disabled, the alpha value is removed from the existing color value in all formats.                     | No      |
| Swatches Only | Set this value to true to hide all color selection widgets (spectrum, hue, color channel inputs, …) except the color swatches.              | No      |
| Swatches      | A JSON encoded array of the desired color swatches to be displayed. If the list is empty, the swatches are disabled.[^2]                     | -       |

[^1]: Hex: outputs #RRGGBB or #RRGGBBAA. RGB: outputs rgb(R,G,B) or rgba(R,G,B,A). HSL: outputs hsl(H,S,L) or hsla(H,S,L,A). Mixed: outputs #RRGGBB when alpha is 1; otherwise rgba(R,G,B,A).
[^2]: Example: `["#264653", "#2a9d8f", "#e9c46a", "rgb(244,162,97)", "#e76f51", "#d62828", "navy", "#07b", "#0096c7", "#00b4d880", "rgba(0,119,182,0.8)"]`.

### Color channel inputs

Below the color sliders, the picker contains an input field for every color
channel. The fields follow the selected format and update the color while you
type:

| Format | Fields                                                                         |
|--------|--------------------------------------------------------------------------------|
| Hex    | R, G, B (and A, if alpha is shown) as hexadecimal values (`00` - `ff`)         |
| RGB    | R, G, B (`0` - `255`) (and A, if alpha is shown) (`0` - `1`)                   |
| HSL    | H (`0` - `360`), S, L (`0` - `100`) (and A, if alpha is shown) (`0` - `1`)     |

The fields are hidden, if only the swatches are shown.

## Output Options

The following output options could be set in template variable settings if the
output type is set to `ColorPicker`.

![Output Options](img/output-options.png)

| Setting | Description                                                                                                  | Default |
|---------|--------------------------------------------------------------------------------------------------------------|---------|
| Format  | Set the preferred color string format.[^3]                                                                   | Hex     |
| Alpha   | Enable or disable alpha output support.                                                                      | No      |
| Output  | The output type.[^4]                                                                                         | CSS     |
| Strip   | Strip the "#" prefix from the hex CSS output (the output is the same as before version 2.0).                 | No      |

[^3]: Hex: outputs #RRGGBB or #RRGGBBAA. RGB: outputs rgb(R,G,B) or rgba(R,G,B,A). HSL: outputs hsl(H,S,L) or hsla(H,S,L,A).
[^4]: Examples for CSS output are described under Format. Example for JSON output: Hex: ["80","ff","00"] or ["80","ff","00",0.5], RGB: [128,255,0] or [128,255,0,0.5], HSL: [90,"100%","50%"] or [90,"100%","50%",0.5]

!!! note

    If the color value is not valid for the input format of the template variable,
    the stored value is output unchanged and an error is logged in the MODX error
    log.
