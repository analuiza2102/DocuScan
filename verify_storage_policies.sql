-- =====================================================
-- SCRIPT DE VERIFICAÇÃO DAS POLICIES DE STORAGE
-- =====================================================

-- 1. Verificar se a função is_member_of_group existe
SELECT 
  EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'is_member_of_group'
  ) as function_exists;

-- 2. Verificar policies ativas no storage.objects
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'objects' 
  AND schemaname = 'storage'
ORDER BY policyname;

-- 3. Verificar se RLS está ativo
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE schemaname = 'storage' 
  AND tablename = 'objects';

-- 4. Verificar buckets existentes
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets;

-- 5. Testar função is_member_of_group (substitua os UUIDs)
-- SELECT public.is_member_of_group(
--   '550e8400-e29b-41d4-a716-446655440000'::uuid,  -- group_id
--   auth.uid()  -- user_id atual
-- );

-- 6. Ver alguns arquivos de exemplo (se existirem)
SELECT 
  name,
  bucket_id,
  (string_to_array(name, '/'))[1] as extracted_group_id,
  created_at
FROM storage.objects 
WHERE bucket_id IN ('group-documents', 'documents')
LIMIT 10;
