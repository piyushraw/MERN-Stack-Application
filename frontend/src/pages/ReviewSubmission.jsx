// frontend/src/pages/ReviewSubmission.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API from '../services/api';
import AnnotationCanvas from '../components/AnnotationCanvas';

export default function ReviewSubmission() {
  const { id } = useParams();
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const canvasRef = useRef();

  useEffect(() => {
    loadSubmission();
  }, [id]);

  const loadSubmission = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/submissions/${id}`);
      setSub(res.data);
      setSelectedIndex(0);
    } catch (err) {
      console.error('Failed to load submission', err);
      alert('Failed to load submission');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (index) => {
    if (!sub) return null;
    if (sub.annotatedImages && sub.annotatedImages[index] && sub.annotatedImages[index].dataUrl) {
      return sub.annotatedImages[index].dataUrl;
    }
    if (sub.imagePaths && sub.imagePaths[index]) {
      return `${API.defaults.baseURL.replace('/api','')}/uploads/images/${sub.imagePaths[index]}`;
    }
    return null;
  };

  const setTool = (tool) => {
    if (!canvasRef.current) return;
    // for shapes we set tool and ensure canvas drawing mode is off
    if (['rect', 'circle', 'arrow', 'select'].includes(tool)) {
      canvasRef.current.setTool(tool);
    } else if (tool === 'draw') {
      canvasRef.current.setTool('draw');
    }
  };

  const saveAnnotations = async () => {
    try {
      // canvas JSON and dataurl
      const annotations = canvasRef.current.toJSON();
      const annotatedImageDataUrl = canvasRef.current.toDataUrl();
      const payload = { annotations, annotatedImageDataUrl, imageIndex: selectedIndex };
      await API.put(`/submissions/${id}/annotations`, payload);
      alert('Saved annotations');
      await loadSubmission();
    } catch (err) {
      console.error(err);
      alert('Save failed');
    }
  };

  const generatePDF = async () => {
    try {
      const res = await API.post(`/pdf/${id}/generate`);
      alert('Report generated: ' + res.data.reportUrl);
      await loadSubmission();
    } catch (err) {
      console.error(err);
      alert('PDF generation failed');
    }
  };

  if (loading) return <div><Navbar title="Review" /><div className="container mt-8">Loading...</div></div>;
  if (!sub) return <div><Navbar title="Review" /><div className="container mt-8">Submission not found</div></div>;

  const imageUrl = getImageUrl(selectedIndex);

  return (
    <div>
      <Navbar title="Review Submission" />
      <div className="container mt-8 grid md:grid-cols-3 gap-6">
        {/* Thumbnails */}
        <div className="card">
          <h4 className="font-semibold mb-3">Images</h4>
          <div className="space-y-3">
            {sub.imagePaths && sub.imagePaths.length > 0 ? (
              sub.imagePaths.map((p, i) => {
                const thumbUrl = `${API.defaults.baseURL.replace('/api','')}/uploads/images/${p}`;
                const isSelected = selectedIndex === i;
                return (
                  <div key={i} className={`p-2 border rounded flex items-center gap-3 cursor-pointer ${isSelected ? 'border-indigo-500' : ''}`}
                       onClick={() => setSelectedIndex(i)}>
                    <img src={thumbUrl} alt={`thumb-${i}`} className="w-20 h-20 object-cover rounded" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Image {i + 1}</div>
                      <div className="text-xs text-slate-500">{sub.annotatedImages && sub.annotatedImages[i] ? 'Annotated' : 'Not annotated'}</div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-sm text-slate-500">No images found</div>
            )}
          </div>
        </div>

        {/* Annotation canvas and toolbar */}
        <div className="md:col-span-2 card">
          <h4 className="font-semibold mb-3">Annotate Image</h4>

          {/* Toolbar */}
          <div className="mb-3 flex flex-wrap gap-2 items-center">
            <button className="small-btn" onClick={() => setTool('select')}>Select/Move</button>
            <button className="small-btn" onClick={() => setTool('rect')}>Rectangle</button>
            <button className="small-btn" onClick={() => setTool('circle')}>Circle</button>
            <button className="small-btn" onClick={() => setTool('arrow')}>Arrow</button>
            <button className="small-btn" onClick={() => setTool('draw')}>Freehand</button>
            <button className="small-btn" onClick={() => canvasRef.current.undo()}>Undo</button>
            <button className="ml-auto btn" onClick={saveAnnotations}>Save</button>
          </div>

          <div className="mb-3">
            {imageUrl ? (
              <AnnotationCanvas ref={canvasRef} imageUrl={imageUrl} />
            ) : (
              <div className="text-sm text-slate-500">No image selected</div>
            )}
          </div>

          <div className="flex gap-2">
            <button className="btn" onClick={generatePDF}>Generate PDF Report</button>
            {sub.reportUrl && <a className="small-btn" href={`${API.defaults.baseURL.replace('/api','')}${sub.reportUrl}`} target="_blank" rel="noreferrer">Open Generated PDF</a>}
          </div>
        </div>

      </div>
    </div>
  );
}
