import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function useQuizData(path) {
    const [state, setState] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        api.get(path, { signal: controller.signal })
            .then(({ data }) => setState({ path, data }))
            .catch(error => {
                if (!controller.signal.aborted) {
                    setState({ path, error: error.response?.data?.message || 'Không thể tải dữ liệu.' });
                }
            });

        return () => controller.abort();
    }, [path]);

    return state?.path === path ? state : { loading: true };
}