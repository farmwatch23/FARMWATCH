const KEY = "farmwatch_bag";
export const getBag = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
};
const save = b => localStorage.setItem(KEY, JSON.stringify(b));

export function addToBag(item) {
  const bag = getBag();
  const found = bag.find(i => i.cropId === item.cropId);
  if (found) found.quantity += item.quantity;
  else bag.push(item);
  save(bag);
}
export const removeFromBag = id => save(getBag().filter(i => i.cropId !== id));
export const clearBag = () => localStorage.removeItem(KEY);
export const setQty = (id, q)=> save(gatBag().map(i => i.cropId === id ? {...i, quantity: q} : i));