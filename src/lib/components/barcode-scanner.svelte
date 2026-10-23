<script lang="ts">
	import type { IScannerControls } from '@zxing/browser';
	import { Button } from '$lib/components/ui/button/index.js';
	import { isBarcode } from '$lib/barcode';

	let {
		open = $bindable(false),
		ondetected
	}: { open?: boolean; ondetected: (code: string) => void } = $props();

	let video: HTMLVideoElement;
	let dialog: HTMLDialogElement;
	let controls: IScannerControls | null = null;
	let error = $state('');
	// bumps on every start/stop so a late camera promise cannot outlive its dialog
	let session = 0;

	$effect(() => {
		if (open) {
			dialog.showModal();
			start();
		} else {
			stop();
			if (dialog.open) dialog.close();
		}
		return stop;
	});

	async function start() {
		const id = ++session;
		error = '';
		try {
			// 1D only: EAN/UPC product codes, no QR codes from packaging
			const { BrowserMultiFormatOneDReader } = await import('@zxing/browser');
			const scan = await new BrowserMultiFormatOneDReader().decodeFromConstraints(
				// rear camera on phones, first camera elsewhere
				{ video: { facingMode: 'environment' } },
				video,
				(result) => {
					const code = result?.getText();
					if (id !== session || !code || !isBarcode(code)) return;
					close();
					ondetected(code);
				}
			);
			if (id === session) controls = scan;
			else scan.stop();
		} catch {
			if (id === session)
				error = 'Could not open the camera. Check the browser permission and try again.';
		}
	}

	function stop() {
		session++;
		controls?.stop();
		controls = null;
	}

	function close() {
		open = false;
	}
</script>

<dialog
	bind:this={dialog}
	aria-label="Scan barcode"
	onclose={close}
	class="m-auto w-[min(90vw,26rem)] rounded-xl border bg-card p-4 text-card-foreground shadow-lg backdrop:bg-black/60"
>
	<video
		bind:this={video}
		class="aspect-4/3 w-full rounded-lg bg-black object-cover"
		playsinline
		muted
	></video>
	<p role="status" class="mt-3 text-center text-sm text-muted-foreground">
		{error || 'Point the camera at a barcode'}
	</p>
	<Button variant="outline" class="mt-3 h-11 w-full" onclick={close}>Cancel</Button>
</dialog>
