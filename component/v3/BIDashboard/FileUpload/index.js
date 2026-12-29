import React from 'react';
import { Form } from 'react-bootstrap';

const FileUpload = ({ id, label }) => {
  return (
    <Form.Group>
      <Form.File id={id} label={label} />
    </Form.Group>
  );
};

export default FileUpload;
