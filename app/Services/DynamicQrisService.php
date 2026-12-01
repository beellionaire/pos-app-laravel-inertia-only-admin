<?php

namespace App\Services;

use InvalidArgumentException;

class DynamicQrisService
{
    /**
     * Ubah string QRIS Statis (DANA Bisnis) menjadi QRIS Dinamis dengan nominal terkunci.
     */
    public function generate(string $staticQris, int $amountIdr): string
    {
        $raw = trim($staticQris);

        if ($raw === '' || ! str_starts_with($raw, '000201')) {
            throw new InvalidArgumentException('Format string QRIS Statis tidak valid.');
        }

        if ($amountIdr <= 0) {
            throw new InvalidArgumentException('Nominal transaksi QRIS harus lebih dari 0.');
        }

        // 1. Hapus tag CRC lama di bagian akhir (6304XXXX) jika ada
        $withoutCrc = preg_replace('/6304[0-9A-Fa-f]{4}$/', '', $raw) ?? $raw;

        // 2. Parse struktur EMVCo TLV (Tag 2 digit, Length 2 digit, Value)
        $tags = $this->parseTlv($withoutCrc);

        // 3. Ubah Point of Initiation Method (Tag 01): "11" (Statis) -> "12" (Dinamis)
        $tags['01'] = '12';

        // 4. Sisipkan Tag 54 (Transaction Amount) sebelum Tag 58 (Country Code)
        $amountStr = (string) $amountIdr;
        $rebuilt = '';
        $amountInserted = false;

        foreach ($tags as $tag => $value) {
            if ($tag === '54' || $tag === '63') {
                continue;
            }

            if ($tag === '58' && ! $amountInserted) {
                $rebuilt .= $this->formatTag('54', $amountStr);
                $amountInserted = true;
            }

            $rebuilt .= $this->formatTag((string) $tag, $value);
        }

        if (! $amountInserted) {
            $rebuilt .= $this->formatTag('54', $amountStr);
        }

        // 5. Tambahkan header Tag 63 ("6304") lalu hitung ulang CRC-16 CCITT
        $payloadForCrc = $rebuilt . '6304';

        return $payloadForCrc . $this->crc16($payloadForCrc);
    }

    /**
     * @return array<string, string>
     */
    private function parseTlv(string $data): array
    {
        $result = [];
        $index = 0;
        $length = strlen($data);

        while ($index + 4 <= $length) {
            $tag = substr($data, $index, 2);
            $lenStr = substr($data, $index + 2, 2);

            if (! ctype_digit($lenStr)) {
                break;
            }

            $valLen = (int) $lenStr;
            $value = substr($data, $index + 4, $valLen);
            $result[$tag] = $value;
            $index += 4 + $valLen;
        }

        return $result;
    }

    private function formatTag(string $tag, string $value): string
    {
        $len = str_pad((string) strlen($value), 2, '0', STR_PAD_LEFT);

        return $tag . $len . $value;
    }

    private function crc16(string $payload): string
    {
        $crc = 0xFFFF;
        $len = strlen($payload);

        for ($i = 0; $i < $len; $i++) {
            $crc ^= (ord($payload[$i]) << 8);
            for ($bit = 0; $bit < 8; $bit++) {
                if (($crc & 0x8000) !== 0) {
                    $crc = (($crc << 1) ^ 0x1021) & 0xFFFF;
                } else {
                    $crc = ($crc << 1) & 0xFFFF;
                }
            }
        }

        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }
}