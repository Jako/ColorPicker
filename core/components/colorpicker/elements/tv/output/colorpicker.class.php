<?php

use OzdemirBurak\Iris\Color\Factory;
use OzdemirBurak\Iris\Exceptions\AmbiguousColorString;
use OzdemirBurak\Iris\Exceptions\InvalidColorException;

/**
 * ColorPicker Output Render
 *
 * @package colorpicker
 * @subpackage output_render
 */
class ColorPickerOutputRender extends modTemplateVarOutputRender
{
    /**
     * Process Output Render
     *
     * @param string $value
     * @param array $params
     * @return string
     */
    public function process($value, array $params = [])
    {
        $inputProperties = $this->tv->get('input_properties');

        $inputFormat = $inputProperties['format'] ?? 'hex';
        $inputAlpha = isset($inputProperties['alpha']) && $inputProperties['alpha'] == 'true';

        $outputFormat = $params['color_format'] ?? 'hex';
        $outputAlpha = isset($params['color_alpha']) && ($params['color_alpha'] == 'true' || $params['color_alpha'] == true);
        $outputType = isset($params['color_output']) && ($params['color_output'] == 'json') ? 'json' : 'css';
        $outputStrip = isset($params['color_strip']) && ($params['color_strip'] == 'true' || $params['color_strip'] == true);

        $output = $value;
        $parsed = false;
        if ($value) {
            try {
                if ($inputFormat === 'mixed') {
                    $color = Factory::init($value);
                } else {
                    $inputClass = 'OzdemirBurak\\Iris\\Color\\' . ucfirst($inputFormat) . ($inputAlpha ? 'a' : '');
                    $color = new $inputClass($value);
                }

                $outputMethod = 'to' . ucfirst($outputFormat) . ($outputAlpha ? 'a' : '');
                if ($outputType !== 'json') {
                    $output = (string)$color->$outputMethod();
                } else {
                    $output = json_encode($color->$outputMethod()->values());
                }
                $parsed = true;
            } catch (AmbiguousColorString | InvalidColorException $e) {
                $this->modx->log(\xPDO::LOG_LEVEL_ERROR, get_class($e) . ' for the color "' . $value . '": ' . $e->getMessage(), '', 'ColorPicker');
                $output = $value;
            }
        }
        return ($parsed && $outputFormat === 'hex' && $outputType === 'css' && $outputStrip) ? substr($output, 1) : $output;
    }
}

return 'ColorPickerOutputRender';
