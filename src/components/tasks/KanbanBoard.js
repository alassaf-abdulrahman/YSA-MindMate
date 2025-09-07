// src/components/tasks/KanbanBoard.js
import React from 'react';
import { ScrollView } from 'react-native';
import TaskColumn from './TaskColumn';

export default function KanbanBoard({ columns }) {
    return (
        <ScrollView
            horizontal
            style={{ flex: 1 }}                         // give inner lists real height
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}
        >
            {columns.map((c) => (
                <TaskColumn
                    key={c.key}
                    title={c.title}
                    tasks={c.tasks}
                    canMoveNext={!!c.canMoveNext}
                    canMoveBack={!!c.canMoveBack}
                    onMoveForward={c.onMoveForward}
                    onMoveBack={c.onMoveBack}
                    onEdit={c.onEdit}
                    onDelete={c.onDelete}
                />
            ))}
        </ScrollView>
    );
}
