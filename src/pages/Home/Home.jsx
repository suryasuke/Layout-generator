import React, { useEffect, useState, useMemo } from 'react';
import './Home.css';
import sad from '../../assets/sadEmotion.json';
import Lottie from 'lottie-react';
import { deleteshape } from '../../API/shape.js';
import { useSelector } from 'react-redux';
import { getUserValue } from '../../API/user.js';
import DeleteIcon from '@mui/icons-material/Delete';
import { UpdateShape } from '../../API/shape.js';

function Home() {
  const [shapeType, setShapeType] = useState('circle');
  const [radius, setRadius] = useState('');
  const [side, setSide] = useState('');
  const [height, setHeight] = useState('');
  const [width, setWidth] = useState('');
  const [color, setColor] = useState('#000000');
  const [localShapes, setLocalShapes] = useState([]);
  const [DBshapes, setDBShapes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const auth = useSelector((state) => state.user);
  const currentUser = auth?.user?.user || auth?.user || null;

  useEffect(() => {
    async function fetchData() {
      if (!currentUser) {
        setDBShapes([]);
        return;
      }
      try {
        const res = await getUserValue(currentUser.id);
        const shapesFromServer = res?.data?.layouts?.shapes ?? [];
        const normalized = Array.isArray(shapesFromServer) ? shapesFromServer : (Array.isArray(shapesFromServer[0]) ? shapesFromServer[0] : []);
        console.log('Fetched shapes from DB:', normalized);
        setDBShapes(normalized);
      } catch (err) {
        console.error('Failed to fetch shapes from DB', err);
        setDBShapes([]);
      }
    }
    fetchData();
  }, [currentUser]);

  const addLocalShape = () => {
    const newShape = { type: shapeType, color, _tmpId: `tmp-${Date.now()}` };

    if (shapeType === 'circle') {
      const r = Number(radius);
      if (!r || r <= 0) return alert('Radius must be > 0');
      newShape.radius = r;
    } else if (shapeType === 'square') {
      const s = Number(side);
      if (!s || s <= 0) return alert('Side must be > 0');
      newShape.side = s;
    } else if (shapeType === 'rectangle') {
      const h = Number(height);
      const w = Number(width);
      if (!h || h <= 0 || !w || w <= 0) return alert('Height & Width must be > 0');
      newShape.height = h;
      newShape.width = w;
    }

    setLocalShapes(prev => Array.isArray(prev) ? [...prev, newShape] : [newShape]);

    setRadius('');
    setSide('');
    setHeight('');
    setWidth('');
  };


const saveLayoutToDb = async () => {
  if (!currentUser) return alert('Please log in to save shapes.');
  const finalArr = (Array.isArray(DBshapes) && DBshapes.length > 0)
    ? [...DBshapes, ...(Array.isArray(localShapes) ? localShapes : [])]
    : (Array.isArray(shapesToRender) ? shapesToRender : []);

  if (!Array.isArray(finalArr) || finalArr.length === 0) return alert('No shapes to save.');
  if (saving) return;
  setSaving(true);

  try {
    console.log('Saving final shapes to server (replace):', finalArr);

    const res = await UpdateShape(finalArr, currentUser.id);

    const savedShapes = res?.data?.layouts?.shapes ?? null;
    const serverShapes = Array.isArray(savedShapes) ? savedShapes : finalArr;

    setDBShapes(serverShapes);
    setLocalShapes([]); 

    alert('Layout saved successfully.');
  } catch (err) {
    console.error('saveLayoutToDb error', err);
    alert('Failed to save layout to server (changes remain local).');
  } finally {
    setSaving(false);
  }
};




 
  const shapesToRender = useMemo(() => {
    return (Array.isArray(DBshapes) && DBshapes.length > 0) ? DBshapes : (Array.isArray(localShapes) ? localShapes : []);
  }, [DBshapes, localShapes]);

  const writeBackShapes = (newArr) => {

    if (Array.isArray(DBshapes) && DBshapes.length > 0) {
      setDBShapes(newArr);
    } else {
      setLocalShapes(newArr);
    }
    
    console.log('Reordered shapes:', newArr);
  };

  const moveShape = (index, direction) => {
    const arr = Array.isArray(shapesToRender) ? [...shapesToRender] : [];
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= arr.length) return;
 
    const tmp = arr[newIndex];
    arr[newIndex] = arr[index];
    arr[index] = tmp;
    writeBackShapes(arr);
  };

  const moveUp = (index) => moveShape(index, -1);
  const moveDown = (index) => moveShape(index, 1);

  const ondelete = async (index) => {
    if (!currentUser) return alert('Please login to delete');
    if (!Number.isInteger(index)) return console.warn('delete index must be integer', index);
    if (deleting) return;
    setDeleting(true);

    try {
      const res = await deleteshape(currentUser.id, index);
      const updated = res?.data?.layouts?.shapes ?? null;
      if (Array.isArray(updated)) setDBShapes(updated);
      else {
        
        const refetch = await getUserValue(currentUser.id);
        const shapesFromServer = refetch?.data?.layouts?.shapes ?? [];
        setDBShapes(Array.isArray(shapesFromServer) ? shapesFromServer : []);
      }
    } catch (err) {
      console.error('Delete failed', err);
      alert('Delete failed — try again');
    } finally {
      setDeleting(false);
    }
  };

  const renderShapeBox = (shape, index) => {
    const baseStyle = {
      backgroundColor: shape.color ?? '#000',
      display: 'inline-block',
    };

    const controls = (
      <div className="shape-controls-inline">
        <button onClick={() => moveUp(index)} disabled={index === 0} title="Move up">↑</button>
        <button onClick={() => moveDown(index)} disabled={index === shapesToRender.length - 1} title="Move down">↓</button>
        <DeleteIcon className='deleteicon' onClick={() => ondelete(index)} />
      </div>
    );

    if (shape.type === 'circle') {
      const size = (shape.radius ?? 0) * 2;
      return (
        <div key={shape._tmpId ?? index} className="shape-item">
          <div className='N-S'>
            <p>{shape.type.toUpperCase()}</p>
            {controls}
          </div>
          <div
            className="shape circle"
            style={{
              ...baseStyle,
              width: size,
              height: size,
              borderRadius: '50%',
            }}
          />
        </div>
      );
    }

    if (shape.type === 'square') {
      const s = shape.side ?? 0;
      return (
        <div key={shape._tmpId ?? index} className="shape-item">
          <div className='N-S'>
            <p>{shape.type.toUpperCase()}</p>
            {controls}
          </div>
          <div
            className="shape"
            style={{
              ...baseStyle,
              width: s,
              height: s,
            }}
          />
        </div>
      );
    }

    if (shape.type === 'rectangle') {
      const h = shape.height ?? 0;
      const w = shape.width ?? 0;
      return (
        <div key={shape._tmpId ?? index} className="shape-item">
          <div className='N-S'>
            <p>{shape.type.toUpperCase()}</p>
            {controls}
          </div>
          <div
            className="shape"
            style={{
              ...baseStyle,
              width: w,
              height: h,
            }}
          />
        </div>
      );
    }

    return null;
  };

  return (
    <div className="shape-page">
      <div className="shape-form">
        <h1>Generate your shape</h1>

        <label>Select Shape</label>
        <select value={shapeType} onChange={(e) => setShapeType(e.target.value)}>
          <option value="circle">Circle</option>
          <option value="square">Square</option>
          <option value="rectangle">Rectangle</option>
        </select>

        {shapeType === 'circle' && (
          <input
            type="number"
            placeholder="Radius"
            value={radius}
            onChange={(e) => setRadius(e.target.value)}
          />
        )}

        {shapeType === 'square' && (
          <input
            type="number"
            placeholder="Side length"
            value={side}
            onChange={(e) => setSide(e.target.value)}
          />
        )}

        {shapeType === 'rectangle' && (
          <>
            <input
              type="number"
              placeholder="Height"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
            <input
              type="number"
              placeholder="Width"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
          </>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            aria-label="Choose color"
          />
          <div
            className="color-preview"
            style={{
              width: 40,
              height: 40,
              background: color,
              border: '1px solid #ccc',
              borderRadius: 6,
            }}
          />
        </div>

        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <button type="button" onClick={addLocalShape} disabled={saving}>
            Add Shape
          </button>
          <button type="button" onClick={saveLayoutToDb} disabled={saving}>
            Save Layout
          </button>
        </div>
      </div>

      <div className="shapes-preview">
        <h2>Your Shapes</h2>

        {shapesToRender.length > 0 ? (
          shapesToRender.map((shape, i) => renderShapeBox(shape, i))
        ) : (
          <div className="animation-container">
            <Lottie animationData={sad} loop={true} autoPlay={true} className="sad-animation-404" />
            <p>No shapes added yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
