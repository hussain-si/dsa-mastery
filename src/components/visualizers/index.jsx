import MapLab from './MapLab.jsx';
import { BinaryConverter, BitOperators } from './BitLab.jsx';
import { BinarySearchLab, TwoPointersLab } from './SearchLabs.jsx';
import { ArrayIndexLab, StringIndexLab } from './IndexLabs.jsx';

const REGISTRY = {
  hashmap: (p) => <MapLab mode="map" {...p} />,
  hashset: (p) => <MapLab mode="set" {...p} />,
  bits: (p) => <BinaryConverter {...p} />,
  'bit-ops': (p) => <BitOperators {...p} />,
  'binary-search': (p) => <BinarySearchLab {...p} />,
  'two-pointers': (p) => <TwoPointersLab {...p} />,
  'array-index': (p) => <ArrayIndexLab {...p} />,
  'string-index': (p) => <StringIndexLab {...p} />,
};

export const VISUALIZERS = Object.keys(REGISTRY);

export default function Visualizer({ name, props }) {
  const render = REGISTRY[name];
  if (!render) return <div className="callout danger">Unknown visualizer: {name}</div>;
  return render(props || {});
}
