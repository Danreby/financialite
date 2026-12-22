<?php

namespace App\Support;

use ZipArchive;

/** Dados do APK publicado em public/downloads, lidos do próprio arquivo para nunca ficarem velhos. */
class AndroidApp
{
    public const PATH = 'downloads/financialite.apk';

    /** @return array{url: string, size: int, version: string|null}|null null quando o arquivo não existe */
    public static function info(): ?array
    {
        $file = public_path(self::PATH);
        if (! is_file($file)) {
            return null;
        }

        return ['url' => '/'.self::PATH, 'size' => (int) filesize($file), 'version' => self::version($file)];
    }

    private static function version(string $file): ?string
    {
        $zip = new ZipArchive;
        if ($zip->open($file, ZipArchive::RDONLY) !== true) {
            return null;
        }
        $manifest = (string) $zip->getFromName('AndroidManifest.xml');
        $zip->close();

        // O manifesto é XML binário, com os textos em UTF-16 ou UTF-8: sem os bytes nulos, os dois ficam iguais.
        return preg_match('/(?<![\d.])\d+\.\d+\.\d+(?![\d.])/', str_replace("\0", '', $manifest), $match) === 1 ? $match[0] : null;
    }
}
