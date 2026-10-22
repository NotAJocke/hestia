<script lang="ts">
	import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
	import { Button } from '$lib/components/ui/button/index.js';

	let {
		open = $bindable(false),
		ondetected
	}: { open?: boolean; ondetected: (code: string) => void } = $props();

	let video: HTMLVideoElement;
	let dialog: HTMLDialogElement;
	let controls: IScannerControls | null = null;
	let error = $state('');

	$effect(() => {
		if (open) {
			dialog.showModal();
			start();
		} else {
			stop();
			if (dialog.open) dialog.close();
		}
	});

	async function start() {
		error = '';
		try {
			const scan = await new BrowserMultiFormatReader().decodeFromConstraints(
				// rear camera on phones, first camera elsewhere
				{ video: { facingMode: 'environment' } },
				video,
				(result) => {
					if (!result) return;
					close();
					ondetected(result.getText());
				}
			);
			// the dialog may have closed while the camera was starting
			if (open) controls = scan;
			else scan.stop();
		} catch {
			error = 'Could not open the camera. Check the browser permission and try again.';
		}
	}

	function stop() {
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
	<p class="mt-3 text-center text-sm text-muted-foreground">
		{error || 'Point the camera at a barcode'}
	</p>
	<Button variant="outline" class="mt-3 h-11 w-full" onclick={close}>Cancel</Button>
</dialog>
