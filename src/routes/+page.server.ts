import type { PageServerLoad } from './$types';
import { getProjectPulse } from '$lib/server/github';

export const config = {
	isr: {
		expiration: 3600
	}
};

export const load: PageServerLoad = async () => {
	const pulse = await getProjectPulse();
	return { pulse };
};
