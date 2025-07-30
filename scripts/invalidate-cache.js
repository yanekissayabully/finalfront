// scripts/invalidate-cache.js
// Скрипт для инвалидации кеша из внешних систем

const REVALIDATE_URL = process.env.SITE_URL + '/api/revalidate';
const SECRET = process.env.REVALIDATE_SECRET;

async function invalidateCache(tags = []) {
  try {
    const response = await fetch(REVALIDATE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        secret: SECRET,
        tags: tags.length > 0 ? tags : undefined
      })
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Cache invalidated successfully:', result);
    } else {
      console.error('❌ Failed to invalidate cache:', result);
    }
  } catch (error) {
    console.error('❌ Error invalidating cache:', error);
  }
}

// Примеры использования:

// Инвалидировать все
// invalidateCache();

// Инвалидировать конкретные теги
// invalidateCache(['products', 'categories']);

// Инвалидировать конкретный товар
// invalidateCache(['product-some-slug']);

// Инвалидировать конкретную категорию
// invalidateCache(['category-some-slug']);

module.exports = { invalidateCache };
