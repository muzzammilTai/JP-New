import React, { useState } from 'react';
import AccommodationsModule from './AccommodationsModule';
import AccommodationForm from './AccommodationForm';

const PropertiesManager = ({ initialView = 'list' }) => {
    const [view, setView] = useState(initialView); // 'list', 'form'
    const [editingItem, setEditingItem] = useState(null);

    const handleCreate = () => {
        setEditingItem(null);
        setView('form');
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setView('form');
    };

    const handleSuccess = () => {
        setView('list');
        setEditingItem(null);
    };

    const handleCancel = () => {
        setView('list');
        setEditingItem(null);
    };

    if (view === 'form') {
        return (
            <AccommodationForm
                initialData={editingItem}
                onCancel={handleCancel}
                onSuccess={handleSuccess}
            />
        );
    }

    return (
        <AccommodationsModule
            onCreate={handleCreate}
            onEdit={handleEdit}
        />
    );
};

export default PropertiesManager;
