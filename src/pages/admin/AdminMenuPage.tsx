import { useState } from 'react';
import { api, errorText, rub, type Category, type Menu, type MenuItem } from '../../api';
import { Photo } from '../../components/Photo';
import { ErrorBox, Loading } from '../../components/Status';
import { useBackButton } from '../../components/useBackButton';
import { showAlert } from '../../telegram';
import { onlyName, onlyText } from '../../input';
import { useApi } from '../../useApi';

export default function AdminMenuPage() {
  const backLink = useBackButton('/admin');
  const { data: menu, error, loading, reload } = useApi<Menu>('/api/menu?all=1');
  const [editing, setEditing] = useState<number | 'new' | null>(null);

  async function save(path: string, method: 'POST' | 'PATCH', body: unknown): Promise<boolean> {
    try {
      await api(path, { method, body });
      reload();
      return true;
    } catch (e) {
      showAlert(errorText(e));
      return false;
    }
  }

  if (loading) return <div className="page">{backLink}<Loading /></div>;
  if (!menu) return <div className="page">{backLink}<ErrorBox text={error ?? 'Не удалось загрузить меню'} onRetry={reload} /></div>;

  return (
    <div className="page">
      {backLink}
      <h1>Редактор меню</h1>

      <h2>Категории</h2>
      {menu.categories.map((c) => (
        <CategoryRow key={`${c.id}:${c.name}:${c.sort}`} category={c} onSave={(body) => save(`/api/admin/categories/${c.id}`, 'PATCH', body)} />
      ))}
      <NewCategory onSave={(body) => save('/api/admin/categories', 'POST', body)} />

      <h2>Блюда</h2>
      {editing === 'new' ? (
        <ItemForm categories={menu.categories} onCancel={() => setEditing(null)}
                  onSave={async (body) => (await save('/api/admin/items', 'POST', body)) && setEditing(null)} />
      ) : (
        <button className="btn" onClick={() => setEditing('new')} disabled={menu.categories.length === 0}>
          + Новое блюдо
        </button>
      )}

      {menu.categories.map((c) => (
        <section key={c.id}>
          <h3>{c.name}{c.isHidden && <span className="hint"> (скрыта)</span>}</h3>
          {menu.items.filter((i) => i.categoryId === c.id).map((item) =>
            editing === item.id ? (
              <ItemForm key={item.id} item={item} categories={menu.categories} onCancel={() => setEditing(null)}
                        onSave={async (body) => (await save(`/api/admin/items/${item.id}`, 'PATCH', body)) && setEditing(null)} />
            ) : (
              <div key={item.id} className={`card admin-item ${item.isHidden ? 'card-off' : ''}`}>
                <Photo url={item.photoUrl} alt={item.name} />
                <div className="admin-item-body">
                  <div className="row">
                    <b>{item.name}</b>
                    <span>{rub(item.price)}</span>
                  </div>
                  <div className="hint">
                    {item.isHidden ? 'Скрыто' : 'Показано'} · {item.isAvailable ? 'В наличии' : 'Нет в наличии'}
                  </div>
                  <div className="actions">
                    <button className="btn" onClick={() => setEditing(item.id)}>Изменить</button>
                    <button className="btn" onClick={() => save(`/api/admin/items/${item.id}`, 'PATCH', { isAvailable: !item.isAvailable })}>
                      {item.isAvailable ? 'Нет в наличии' : 'В наличии'}
                    </button>
                    <button className="btn" onClick={() => save(`/api/admin/items/${item.id}`, 'PATCH', { isHidden: !item.isHidden })}>
                      {item.isHidden ? 'Показать' : 'Скрыть'}
                    </button>
                  </div>
                </div>
              </div>
            ),
          )}
        </section>
      ))}
    </div>
  );
}

function CategoryRow({ category, onSave }: { category: Category; onSave: (body: unknown) => Promise<boolean> }) {
  const [name, setName] = useState(category.name);
  const [sort, setSort] = useState(String(category.sort));
  const changed = name !== category.name || sort !== String(category.sort);
  return (
    <div className={`card category-row ${category.isHidden ? 'card-off' : ''}`}>
      <input value={name} maxLength={100} onChange={(e) => setName(onlyName(e.target.value))} aria-label="Название категории" />
      <input className="input-sort" type="number" inputMode="numeric" value={sort}
             onChange={(e) => setSort(e.target.value)} aria-label="Порядок" />
      <div className="actions">
        <button className="btn" disabled={!changed} onClick={() => onSave({ name, sort: Number(sort) })}>Сохранить</button>
        <button className="btn" onClick={() => onSave({ isHidden: !category.isHidden })}>
          {category.isHidden ? 'Показать' : 'Скрыть'}
        </button>
      </div>
    </div>
  );
}

function NewCategory({ onSave }: { onSave: (body: unknown) => Promise<boolean> }) {
  const [name, setName] = useState('');
  return (
    <div className="card category-row">
      <input value={name} maxLength={100} onChange={(e) => setName(onlyName(e.target.value))} placeholder="Новая категория" />
      <button className="btn" disabled={name.trim() === ''}
              onClick={async () => (await onSave({ name })) && setName('')}>
        Создать
      </button>
    </div>
  );
}

function ItemForm({ item, categories, onSave, onCancel }: {
  item?: MenuItem;
  categories: Category[];
  onSave: (body: unknown) => void;
  onCancel: () => void;
}) {
  const [categoryId, setCategoryId] = useState(String(item?.categoryId ?? categories[0]?.id ?? ''));
  const [name, setName] = useState(item?.name ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [price, setPrice] = useState(item ? String(item.price) : '');
  const [photoUrl, setPhotoUrl] = useState(item?.photoUrl ?? '');
  const [sort, setSort] = useState(String(item?.sort ?? 0));
  const [isAvailable, setIsAvailable] = useState(item?.isAvailable ?? true);
  const [isHidden, setIsHidden] = useState(item?.isHidden ?? false);

  return (
    <div className="card item-form">
      <label className="field">Категория
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="field">Название<input value={name} maxLength={100} onChange={(e) => setName(onlyName(e.target.value))} /></label>
      <label className="field">Описание
        <textarea rows={2} value={description} maxLength={500} onChange={(e) => setDescription(onlyText(e.target.value))} />
      </label>
      <label className="field">Цена, руб. ПМР
        <input type="number" inputMode="numeric" min={0} max={100000} step={1} value={price} onChange={(e) => setPrice(e.target.value)} />
      </label>
      <label className="field">Фото (ссылка https://…)
        <input type="url" maxLength={1000} value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://" />
      </label>
      <label className="field">Порядок
        <input type="number" inputMode="numeric" value={sort} onChange={(e) => setSort(e.target.value)} />
      </label>
      <label className="check"><input type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} /> В наличии</label>
      <label className="check"><input type="checkbox" checked={isHidden} onChange={(e) => setIsHidden(e.target.checked)} /> Скрыто</label>
      <div className="actions">
        <button className="btn" onClick={() => onSave({
          categoryId: Number(categoryId),
          name,
          description,
          price: price.trim() === "" ? null : Number(price),
          photoUrl,
          sort: Number(sort),
          isAvailable,
          isHidden,
        })}>
          Сохранить
        </button>
        <button className="btn btn-plain" onClick={onCancel}>Отмена</button>
      </div>
    </div>
  );
}
