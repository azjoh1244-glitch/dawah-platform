"use client";

import React from 'react';
import ReactQuill, { Quill } from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

// Register Custom Fonts
const Font = Quill.import('formats/font');
Font.whitelist = ['cairo', 'tajawal', 'arial']; // empty string '' is the default font
Quill.register(Font, true);

export default function QuillEditor({ value, onChange }) {
  const modules = {
    toolbar: [
      [{ 'font': ['', 'cairo', 'tajawal', 'arial'] }],
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link', 'image', 'video'],
      ['clean']
    ],
  };

  return (
    <ReactQuill 
      theme="snow" 
      value={value} 
      onChange={onChange}
      className="h-64 mb-10"
      modules={modules}
    />
  );
}
