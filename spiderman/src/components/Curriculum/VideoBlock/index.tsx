
import { Component, h } from "preact";

import { PlayCB } from "../types";
import "./index.css";

interface VidoeBlockParams
{
    on_play: PlayCB,
    url: string,
    name: string,
    mod_key: string
}

export class VideoBlock extends Component<VidoeBlockParams, any>
{
    private url: string = "";
    constructor(props)
    {
        super(props);
        const regex = /(?:.*youtube.com\/embed\/)(.+?)\?.*/;
        const match = props.url.match(regex);
        if (match && match.length == 2) {
            this.url = `https://img.youtube.com/vi/${match[1]}/mqdefault.jpg`;
        }
    }

    render()
    {
        return (
            <div className="curriculum-embedded-video-preview"
                onClick={(e) => { this.props.on_play(this.props.mod_key, this.props.url, this.props.name) }}>
                <img className="curriculum-embedded-video-preview-img" src={this.url}></img>
                <div class="scrim"></div>
                <img className="curriculum-embedded-video-preview-overlay" src="/res/icons/curriculum/overlay.png"></img>
            </div>
        )
    }
}
