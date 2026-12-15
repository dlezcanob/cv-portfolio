-- Corrige los reconocimientos de INAIGEM (06/2022 - 02/2025): 5 líneas sueltas -> 2 reconocimientos
UPDATE experiencias
SET reconocimientos = '[
  {"titulo": "Caso de éxito AWS", "url": "https://aws.amazon.com/es/partners/success/inaigem-itera/"},
  {"titulo": "Reconocimiento Internacional en Datos Abiertos 2024: segundo puesto, categoría Ambiente (PCM, OEA, ILDA). Código de verificación: PCM-SGTD-2024-90-BKGXQI", "url": "https://constancias.digital.gob.pe"}
]'::jsonb
WHERE id = '356dd1bc-b3d1-4fdf-a0d4-ede934499312';