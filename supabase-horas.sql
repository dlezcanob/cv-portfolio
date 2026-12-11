-- =============================================================
-- Horas de capacitación en cursos (tabla educacion)
-- Ejecutar una vez en Supabase Dashboard -> SQL Editor.
-- Horas tomadas de los certificados subidos como sustento.
-- =============================================================

-- 1. Columna nueva (solo se usa en cursos; vacía en grados)
ALTER TABLE educacion ADD COLUMN IF NOT EXISTS horas INTEGER CHECK (horas IS NULL OR horas > 0);

-- 2. Horas por curso
UPDATE educacion SET horas = 24 WHERE id = 'f3bb5952-45e9-4b26-a6a4-17d55051036b'; -- Modernización de la Gestión Pública
UPDATE educacion SET horas = 8 WHERE id = '5573825b-7043-4222-9e84-106d94d70417'; -- Fundamentos para el diseno de perfiles de puestos
UPDATE educacion SET horas = 16 WHERE id = 'a009330a-0dd1-452c-8c4d-7ca00aa69d09'; -- Estructura, Organizacion Y Funcionamiento Del Estado Peruano
UPDATE educacion SET horas = 280 WHERE id = 'b406154b-6d15-4a40-95fa-0f475ee73e51'; -- Modernizacion de la Gestion Publica
UPDATE educacion SET horas = 24 WHERE id = 'b1a709f5-b896-4621-8ad1-1282f84c0210'; -- Transformacion Digital en el Peru
UPDATE educacion SET horas = 16 WHERE id = '51d68bca-3277-49ea-9cbe-fccde8c7b0c8'; -- Curso Implementacion de ISO 27001
UPDATE educacion SET horas = 24 WHERE id = '0daab628-f130-42b4-9288-10c7432b25b2'; -- Gestion del cambio en contexto de crisis
UPDATE educacion SET horas = 240 WHERE id = '5665c2df-2ac8-4394-8dbe-ca0887c1c208'; -- Diplomado Contratacion del estado
UPDATE educacion SET horas = 240 WHERE id = '364b182c-1d85-4a8a-b6be-31ac3abfd328'; -- Diplomado Gestion Publica
UPDATE educacion SET horas = 36 WHERE id = '06d14d49-69e2-46f8-8d29-042685ba3366'; -- Especializacion en innovacion y transformacion digital
UPDATE educacion SET horas = 21 WHERE id = 'b37c3cc5-7d9a-4597-9f63-20e7575c3572'; -- ITIL Fundamentos
UPDATE educacion SET horas = 24 WHERE id = '97bcbcc7-6791-4ec1-ba6e-473336c4d373'; -- Inteligencia Artificial para servidores públicos
UPDATE educacion SET horas = 96 WHERE id = '416c630f-eb92-4b1c-9d03-2cc3e8b743a6'; -- PLANEAMIENTO ESTRATÉGICO EN EL SECTOR PÚBLICO
UPDATE educacion SET horas = 210 WHERE id = 'c50ac818-cd94-47f6-b5cc-72e14be62940'; -- Microsoft Office 2026 Avanzado
UPDATE educacion SET horas = 264 WHERE id = '116f4096-af40-408b-88eb-4257f9712a83'; -- Diplomado en Gestion de Proyectos
UPDATE educacion SET horas = 40 WHERE id = '33cee669-7ed7-4ab2-b9fa-c41923fb382c'; -- Gestión de las Contrataciones Publicas -PEGC
UPDATE educacion SET horas = 252 WHERE id = 'ef262d26-c29b-4626-af5a-c4bf49f94e8f'; -- Diplomado en Gestion de Empresas
UPDATE educacion SET horas = 120 WHERE id = 'd89ab20b-c7d2-424b-a5b1-ec9516b82026'; -- Diplomado de Habilidades Gerenciales

-- 3. Corrección del título (el certificado dice 2016, no 2026)
UPDATE educacion SET titulo = 'Microsoft Office 2016 Avanzado' WHERE id = 'c50ac818-cd94-47f6-b5cc-72e14be62940';

-- 4. Fundamentos de inteligencia artificial (67 h). El curso ya existía (creado desde el admin con su certificado).
UPDATE educacion SET horas = 67 WHERE id = '9bbe682c-3ff5-454e-aa44-298f6682d09a';

-- Pendientes sin horas: Curso AWS DigiTech, Curso de Especializacion de Scrum (ISIL),
-- Curso Implementacion del Modelo de Gestion Documental (Makers tics).